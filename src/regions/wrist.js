// 손목(오른쪽) — 모델·시점·자르기 범위·질환 프리셋
// 질환 문구는 원장님이 직접 고치거나 항목을 추가하는 곳
// stage: 0=겉근육부터 보기, 1=속근육·힘줄부터, 2=인대·신경부터, 3=뼈만
// view: 카메라 방향 [x, y, z]  (-x=엄지 쪽, +x=새끼 쪽, +z=손바닥, -z=손등, +y=팔꿈치 쪽)
// noGhost: 벗긴 층을 흐리게도 남기지 않음 / ghost: 반투명으로 남길 구조물 / dist: 카메라 거리 / offset: 화면 중심 이동(m)

const THENAR = ['Opponens_pollicis_muscle', 'Deep_head_of_flexor_pollicis_brevis',
  'Oblique_head_of_adductor_pollicis', 'Transverse_head_of_adductor_pollicis'];
const FDS = ['Humero-ulnar_head_of_flexor_digitorum_superficialis', 'Radial_head_of_flexor_digitorum_superficialis'];
const MEDIAN = ['Median_nerve', 'Common_palmar_digital_branches_of_median_nerve', 'Proper_palmar_digital_branches_of_median_nerve'];
const FLEXOR_RET = 'Flexor_retinaculum_of_wrist';
const EXT_RET = 'Extensor_retinaculum_of_wrist';
const DQ_SHEATH = 'Tendon_sheath_-_abd_pollicis_longus_-_ext_pollicis_brevis';
const SHEATHS = 'Synovial_sheaths_of_digits_of_hand';

const PRESETS = [
  {
    id: 'cts',
    en: 'Carpal tunnel syndrome',
    title: '손목터널증후군',
    sub: '수근관 증후군(정중신경 압박)',
    stage: 1,
    noGhost: true,
    ghost: [...THENAR, ...FDS], // 얕은 힘줄이 신경을 가려서 반투명
    highlight: MEDIAN,
    offset: [0, -0.02, 0],
    view: [-0.1, 0.05, 1],
    dist: 0.36,
    desc: '손목 앞쪽에는 손목뼈와 지붕 인대(반투명)로 둘러싸인 좁은 터널이 있어요. 이 안을 손가락 굽히는 힘줄 9개와 정중신경(빨간색)이 함께 지나가요. 터널 안에서 신경이 눌리면 엄지·검지·중지 쪽이 저리고 아파요.',
  },
  {
    id: 'dequervain',
    en: 'De Quervain tenosynovitis',
    title: '드퀘르뱅 건초염',
    sub: '손목 엄지 쪽 힘줄집 염증',
    stage: 1,
    noGhost: true,
    highlight: ['Abductor_pollicis_longus', 'Extensor_pollicis_brevis'],
    view: [-1, 0.1, 0],
    dist: 0.36,
    desc: '엄지를 벌리고 펴는 힘줄 두 개(빨간색)가 손목 엄지 쪽의 좁은 힘줄집을 지나가요. 이 힘줄집이 두꺼워지면서 힘줄이 끼어 아픈 병이에요. 엄지를 감싸 쥐고 손목을 새끼 쪽으로 꺾으면 아픈 것이 특징이고, 임신 후반이나 출산 뒤 여성에게 많아요.',
  },
  {
    id: 'tfcc',
    en: 'TFCC injury (triangular fibrocartilage complex)',
    title: '삼각섬유연골 손상',
    sub: 'TFCC 손상',
    stage: 2,
    noGhost: true,
    hide: [EXT_RET, FLEXOR_RET, 'Ulnar_nerve', 'Superficial_branch_of_ulnar_nerve', 'Deep_branch_of_ulnar_nerve', DQ_SHEATH, ...MEDIAN, 'Superficial_branch_of_radial_nerve'],
    highlight: ['Articular_disc_of_distal_radio-ulnar_joint', 'Ulnar_collateral_ligament_of_wrist_joint', 'Palmar_radio-ulnar_ligament', 'Ulnolunate_ligament', 'Ulnotriquetral_ligament'],
    view: [0.6, 0, 1],
    dist: 0.22,
    desc: '손목 새끼 쪽에서 자뼈와 손목뼈 사이를 받쳐 주는 연골과 인대 묶음(빨간색)이에요. 손목의 충격을 받아 주고 두 아래팔뼈가 벌어지지 않게 잡아 줘요. 다치거나 닳으면 손목 새끼 쪽이 아프고 딸깍거리는 느낌이 날 수 있어요.',
  },
  {
    id: 'scaphoid',
    en: 'Scaphoid fracture',
    title: '주상골 골절',
    sub: '손배뼈 골절',
    stage: 3,
    noGhost: true,
    highlight: ['Scaphoid_bone'],
    view: [-0.45, 0.05, 1],
    dist: 0.24,
    desc: '넘어지며 손을 짚을 때 손목뼈 중 가장 잘 부러지는 뼈예요. 엄지 쪽 손목의 오목한 곳을 누르면 아파요. 처음 엑스레이에서 안 보일 수 있고, 피가 적게 통하는 부분이 있어 잘 안 붙거나 뼈가 상할 수 있어서 놓치지 않는 것이 중요해요.',
  },
  {
    id: 'cmc',
    en: 'Thumb CMC joint osteoarthritis',
    title: '엄지 기저부 관절염',
    sub: '제1수근중수관절(CMC) 관절염',
    stage: 3,
    noGhost: true,
    highlight: ['Trapezium_bone', 'First_metacarpal_bone'],
    view: [-0.8, 0, 0.75],
    dist: 0.26,
    desc: '엄지손가락 뿌리와 손목뼈(큰마름뼈)가 만나는 안장 모양 관절의 연골이 닳는 병이에요. 병뚜껑을 열거나 손끝으로 집을 때 엄지 뿌리가 아파요. 폐경 이후 여성에게 많아요.',
  },
  {
    id: 'trigger',
    en: 'Trigger finger (stenosing tenosynovitis)',
    title: '방아쇠 손가락',
    sub: '협착성 건초염',
    stage: 1,
    noGhost: true,
    ghost: ['Lumbrical_muscles_of_hand', ...THENAR],
    highlight: [SHEATHS],
    view: [0.05, -0.1, 1],
    dist: 0.36,
    offset: [0, -0.09, 0], // 손가락 쪽으로 화면 이동
    desc: '손가락을 굽히는 힘줄은 힘줄집(빨간색)을 지나가요. 손바닥 쪽 손가락 뿌리에서 힘줄집 입구가 좁아지고 힘줄이 부으면, 굽혔다 펼 때 걸렸다가 딸깍 하고 펴져요. 엄지와 약지에 가장 많아요.',
  },
];

export default {
  id: 'wrist',
  title: '손목',
  centerIds: ['Capitate_bone', 'Lunate_bone'],
  // 위(아래팔) 0.12m 넘는 부분은 자름, 손끝까지는 다 보이게
  clip: [{ n: [0, 1, 0], o: 0.12 }],
  ligamentLabel: '인대·신경',
  viewDist: 0.6,
  viewOffset: [0, -0.045, 0], // 손끝까지 보이게 화면 중심을 손바닥 쪽으로
  views: [
    ['손바닥', [-0.05, 0.05, 1]], ['엄지 쪽', [-1, 0.05, 0.1]], ['새끼 쪽', [1, 0.05, 0.1]], ['손등', [0.05, 0.05, -1]],
  ],
  // 힘줄·신경이 보이도록 지대와 힘줄집은 반투명
  soft: [FLEXOR_RET, EXT_RET, DQ_SHEATH, SHEATHS],
  presets: PRESETS,
};
