// 관절 움직임 애니메이션 (예: 어깨 외전) — 한 뼈(위팔뼈)를 관절 중심으로 돌리고,
// 근육·힘줄·점액낭은 "움직이는 뼈에 얼마나 가까운가"에 따라 따라 움직이게 해서 자연스럽게 늘어나게 한다.
//
// 부위 설정의 motion 항목:
//   moving: 움직이는 뼈 id (여러 개면 배열), fixed: 고정된 뼈 id들
//   partial: { id: 비율 또는 { f: 비율, offset: [x,y,z] } } — 일부만 통째로 도는 구조물. offset을 주면 회전 중심을 그만큼 옮김
//            (예: 무릎뼈는 허벅지뼈 앞 활차 곡면의 중심을 축으로 65%)
//   follow: [id...] — 근육·인대 층이지만 움직이는 뼈와 100% 같이 움직일 구조물 (예: 연골판은 정강이뼈에 붙어 있음)
//   pivot: { socket: 관절 소켓 id, radius: 소켓 면에서 회전 중심까지(m) }  또는  { center: [id...], offset: [x,y,z] }
//   moveClip: true면 움직이는 뼈를 자르는 면도 같이 돌아감 (정강이가 뒤로 접혀도 같은 길이만 보이게)
//   inwardLimit: 몸 안쪽으로 이 거리(m) 넘는 근육 부분은 고정 (어깨: 흉골·척추에 붙는 근육)
//   axis: 회전축 [x,y,z], poses: [{ label, deg }], hot: { from, to, ids } (이 각도 구간에서 빨갛게)
//   gap: { from: 고정 뼈 id, near: 소켓 중심에서 이 거리(m) 안의 정점만 } — 두 뼈 사이 최소 간격 표시
import * as THREE from 'three';
import { bakeToWorld } from './posture.js';

const CELL = 0.006; // 거리 계산 격자 크기 (6mm)

// 뼈 표면까지의 거리장(3차원 격자) — 각 칸에서 가장 가까운 뼈 정점까지의 대략적인 거리
function distanceField(box, dims, seeds) {
  const [nx, ny, nz] = dims, N = nx * ny * nz;
  const D = new Float32Array(N).fill(1e9);
  const idx = (x, y, z) => x + nx * (y + ny * z);
  const v = new THREE.Vector3();
  for (const geo of seeds) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).sub(box.min).divideScalar(CELL);
      const x = Math.min(nx - 1, Math.max(0, v.x | 0)), y = Math.min(ny - 1, Math.max(0, v.y | 0)), z = Math.min(nz - 1, Math.max(0, v.z | 0));
      D[idx(x, y, z)] = 0;
    }
  }
  // 앞뒤 두 번 훑는 거리 변환 (26방향 이웃)
  const nb = [];
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const o = dx + nx * (dy + ny * dz);
    if (o < 0) nb.push([dx, dy, dz, CELL * Math.hypot(dx, dy, dz)]);
  }
  for (const dir of [1, -1]) {
    const zs = dir > 0 ? [0, nz, 1] : [nz - 1, -1, -1], ys = dir > 0 ? [0, ny, 1] : [ny - 1, -1, -1], xs = dir > 0 ? [0, nx, 1] : [nx - 1, -1, -1];
    for (let z = zs[0]; z !== zs[1]; z += zs[2]) for (let y = ys[0]; y !== ys[1]; y += ys[2]) for (let x = xs[0]; x !== xs[1]; x += xs[2]) {
      const i = idx(x, y, z); let d = D[i];
      for (const [dx, dy, dz, w] of nb) {
        const X = x + dx * dir, Y = y + dy * dir, Z = z + dz * dir;
        if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
        const c = D[idx(X, Y, Z)] + w; if (c < d) d = c;
      }
      D[i] = d;
    }
  }
  return (p) => {
    const x = Math.min(nx - 1, Math.max(0, ((p.x - box.min.x) / CELL) | 0));
    const y = Math.min(ny - 1, Math.max(0, ((p.y - box.min.y) / CELL) | 0));
    const z = Math.min(nz - 1, Math.max(0, ((p.z - box.min.z) / CELL) | 0));
    return D[idx(x, y, z)];
  };
}

export class Motion {
  constructor(R) {
    const cfg = R.cfg.motion;
    this.cfg = cfg; this.R = R;
    this.moveIds = [].concat(cfg.moving);
    for (const m of R.meshes) bakeToWorld(m, R.group);
    const geos = (id) => R.parts.get(id).meshes.map(m => m.geometry);
    const bbox = (ids) => { const b = new THREE.Box3(); for (const g of ids.flatMap(geos)) { g.computeBoundingBox(); b.union(g.boundingBox); } return b; };

    if (cfg.pivot.center) {
      // 회전 중심: 지정 구조물들의 중심 + offset (예: 무릎 = 반월상연골 중심에서 위·뒤로 조금)
      this.pivot = bbox(cfg.pivot.center).getCenter(new THREE.Vector3()).add(new THREE.Vector3(...(cfg.pivot.offset || [0, 0, 0])));
    } else {
      // 회전 중심: 소켓(관절와) 중심에서 움직이는 뼈 머리 쪽으로 radius만큼
      const sock = bbox([cfg.pivot.socket]).getCenter(new THREE.Vector3());
      const headTop = (() => {
        const top = bbox(this.moveIds).max.y, c = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0;
        for (const g of this.moveIds.flatMap(geos)) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y > top - 0.04) { c.add(v); n++; } } }
        return c.divideScalar(n);
      })();
      this.pivot = sock.clone().addScaledVector(headTop.clone().sub(sock).setY(0).normalize(), cfg.pivot.radius);
    }
    this.axis = new THREE.Vector3(...cfg.axis).normalize();

    // 근육 등 연조직: 움직이는 뼈까지 거리(dm)와 고정 뼈까지 거리(df)로 따라 움직일 비율 w 결정
    const box = bbox([...this.moveIds, ...cfg.fixed]).expandByScalar(0.06);
    const size = box.getSize(new THREE.Vector3());
    const dims = [size.x, size.y, size.z].map(s => Math.ceil(s / CELL) + 1);
    const dMove = distanceField(box, dims, this.moveIds.flatMap(geos));
    const dFix = distanceField(box, dims, cfg.fixed.flatMap(geos));

    this.rigid = []; this.soft = []; this.partial = [];
    const v = new THREE.Vector3();
    for (const m of R.meshes) {
      const { id, layer } = m.userData;
      if (cfg.partial?.[id] != null) {
        const pp = typeof cfg.partial[id] === 'number' ? { f: cfg.partial[id] } : cfg.partial[id];
        this.partial.push({ m, f: pp.f, c: this.pivot.clone().add(new THREE.Vector3(...(pp.offset || [0, 0, 0]))) });
        continue;
      }
      if (layer === 'bone') { if (this.moveIds.includes(id)) this.rigid.push(m); continue; }
      if (cfg.follow?.includes(id)) { this.rigid.push(m); continue; }
      const pos = m.geometry.attributes.position, w = new Float32Array(pos.count);
      let any = false;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const dm = dMove(v) + 0.002, df = dFix(v) + 0.002;
        let k = (df * df) / (df * df + dm * dm);
        k = THREE.MathUtils.smoothstep(k, 0.15, 0.85);
        // 몸 안쪽(가슴·등 가운데)으로 멀리 있는 부분은 고정 (모델에 없는 흉골·척추에 붙는 근육)
        if (cfg.inwardLimit != null) {
          const inward = (v.x - this.pivot.x) * (cfg.inwardSign ?? 1), L = cfg.inwardLimit;
          if (inward > L) k *= Math.max(0, 1 - (inward - L) / 0.06);
        }
        w[i] = k; if (k > 0.001) any = true;
      }
      if (any) this.soft.push({ m, p0: pos.array.slice(), n0: m.geometry.attributes.normal.array.slice(), w });
    }

    // 움직이는 뼈(와 그 뼈를 주로 따라가는 근육)는 자르는 면도 함께 돌림
    if (cfg.moveClip) {
      this.movePlanes = R.planes.map(p => p.clone());
      const use = (m) => { m.material.clippingPlanes = this.movePlanes; };
      this.rigid.forEach(use);
      for (const s of this.soft) { let sum = 0; for (const x of s.w) sum += x; if (sum / s.w.length > 0.5) use(s.m); }
    }

    // 간격 계산용 정점 (소켓 근처만, 간격 조밀하게 솎아서)
    const near = (ids, r, step) => {
      const out = [];
      for (const g of ids.flatMap(geos)) { const p = g.attributes.position; for (let i = 0; i < p.count; i += step) { v.fromBufferAttribute(p, i); if (v.distanceTo(this.pivot) < r) out.push(v.clone()); } }
      return out;
    };
    if (cfg.gap) {
      // 지붕(견봉)만: 회전 중심보다 위(above)이고, 몸 안쪽으로 inner 이상 들어가지 않은 정점 (관절와 가장자리 제외)
      const inSign = cfg.inwardSign ?? 1;
      this.gapFixed = near([cfg.gap.from], cfg.gap.near, 1)
        .filter(p => p.y > this.pivot.y + (cfg.gap.above ?? 0.015) && (p.x - this.pivot.x) * inSign < (cfg.gap.inner ?? 0.01));
      this.gapMove = near(this.moveIds, cfg.gap.near, 1);
    }
    this.hotIds = new Set(cfg.hot?.ids || []);
    this.hotActive = false;
    this.t = 0;
    this.apply(0);
  }

  degAt(t) {
    const P = this.cfg.poses, i = Math.min(Math.floor(t), P.length - 2), f = t - i;
    return P.length === 1 ? P[0].deg : P[i].deg + (P[i + 1].deg - P[i].deg) * f;
  }

  rot(deg, c = this.pivot) {
    return new THREE.Matrix4().makeTranslation(c.x, c.y, c.z)
      .multiply(new THREE.Matrix4().makeRotationAxis(this.axis, THREE.MathUtils.degToRad(deg)))
      .multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  }

  apply(t) {
    this.t = t;
    const deg = this.degAt(t);
    const M = this.rot(deg);
    const N = new THREE.Matrix3().setFromMatrix4(M);
    for (const m of this.rigid) { m.matrix.copy(M); m.matrixWorldNeedsUpdate = true; }
    for (const { m, f, c } of this.partial) { m.matrix.copy(this.rot(deg * f, c)); m.matrixWorldNeedsUpdate = true; }
    if (this.movePlanes) this.movePlanes.forEach((p, i) => p.copy(this.R.planes[i]).applyMatrix4(M));

    const a = new THREE.Vector3(), b = new THREE.Vector3(), na = new THREE.Vector3(), nb = new THREE.Vector3();
    for (const s of this.soft) {
      const pos = s.m.geometry.attributes.position, nor = s.m.geometry.attributes.normal;
      const P = pos.array, Nn = nor.array;
      for (let i = 0; i < pos.count; i++) {
        const w = s.w[i], j = i * 3;
        if (w <= 0.001) { if (t === 0 || P[j] !== s.p0[j]) { P[j] = s.p0[j]; P[j + 1] = s.p0[j + 1]; P[j + 2] = s.p0[j + 2]; } continue; }
        a.fromArray(s.p0, j); b.copy(a).applyMatrix4(M); a.lerp(b, w); a.toArray(P, j);
        na.fromArray(s.n0, j); nb.copy(na).applyMatrix3(N); na.lerp(nb, w).normalize(); na.toArray(Nn, j);
      }
      pos.needsUpdate = true; nor.needsUpdate = true;
      s.m.geometry.computeBoundingSphere();
    }

    // 견봉-상완골 간격(두 뼈 정점 사이 최소 거리)
    let gapMm = null;
    if (this.gapFixed) {
      let best = Infinity; const q = new THREE.Vector3();
      for (const p of this.gapMove) {
        q.copy(p).applyMatrix4(M);
        for (const f of this.gapFixed) { const d = q.distanceToSquared(f); if (d < best) best = d; }
      }
      gapMm = Math.sqrt(best) * 1000;
    }
    const h = this.cfg.hot;
    this.hotActive = !!h && deg >= h.from && deg <= h.to;
    return { deg, gapMm, hot: this.hotActive };
  }
}
