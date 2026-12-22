# 손목 뷰어에 들어갈 구조물 목록 (Z-Anatomy 오른쪽 손, ".r")
# layer: muscle_sup(겉근육) / muscle_deep(속근육·힘줄) / ligament(인대·신경·힘줄집) / bone
# easy: 환자용 쉬운 이름, ko: 의학 용어

FING = [("first", "엄지", "제1"), ("second", "검지", "제2"), ("third", "중지", "제3"), ("fourth", "약지", "제4"), ("fifth", "새끼", "제5")]

PARTS = [
    # --- 뼈 ---
    ("Radius.r", "bone", "노뼈(엄지 쪽 아래팔뼈)", "요골"),
    ("Ulna.r", "bone", "자뼈(새끼 쪽 아래팔뼈)", "척골"),
    ("Scaphoid bone.r", "bone", "손배뼈", "주상골"),
    ("Lunate bone.r", "bone", "반달뼈", "월상골"),
    ("Triquetrum bone.r", "bone", "세모뼈", "삼각골"),
    ("Pisiform bone.r", "bone", "콩알뼈", "두상골"),
    ("Trapezium bone.r", "bone", "큰마름뼈", "대능형골"),
    ("Trapezoid bone.r", "bone", "작은마름뼈", "소능형골"),
    ("Capitate bone.r", "bone", "알머리뼈", "유두골"),
    ("Hamate bone.r", "bone", "갈고리뼈", "유구골"),
    *[(f"{e.capitalize()} metacarpal bone.r", "bone", f"손허리뼈({k})", f"{n}중수골") for e, k, n in FING],
    *[(f"Proximal phalanx of {e} finger of hand.r", "bone", f"손가락뼈({k})", f"{k} 근위지골") for e, k, n in FING],
    *[(f"Middle phalanx of {e} finger of hand.r", "bone", f"손가락뼈({k})", f"{k} 중위지골") for e, k, n in FING[1:]],
    *[(f"Distal phalanx of {e} finger of hand.r", "bone", f"손가락뼈({k})", f"{k} 원위지골") for e, k, n in FING],

    # --- 신경 ---
    ("Median nerve.r", "ligament", "손목 가운데 신경(정중신경)", "정중신경"),
    ("Common palmar digital branches of median nerve.r", "ligament", "정중신경 손바닥 가지", "정중신경 총수장지신경"),
    ("Proper palmar digital branches of median nerve.r", "ligament", "정중신경 손가락 가지", "정중신경 고유수장지신경"),
    ("Ulnar nerve.r", "ligament", "새끼 쪽 신경(척골신경)", "척골신경"),
    ("Superficial branch of ulnar nerve.r", "ligament", "척골신경 얕은 가지", "척골신경 천지"),
    ("Deep branch of ulnar nerve.r", "ligament", "척골신경 깊은 가지", "척골신경 심지"),
    ("Superficial branch of radial nerve.r", "ligament", "엄지 쪽 감각신경", "요골신경 천지"),

    # --- 지대·힘줄집 ---
    ("Flexor retinaculum of wrist.r", "ligament", "손목터널 지붕 인대", "굴근지대(횡수근인대)"),
    ("Extensor retinaculum of wrist.r", "ligament", "손등 쪽 힘줄 고정띠", "신근지대"),
    ("Tendon sheath - abd. pollicis longus - ext. pollicis brevis.r", "ligament", "엄지 힘줄집", "제1 신전구획 건초(장무지외전근·단무지신근)"),
    ("Synovial sheaths of digits of hand.r", "ligament", "손가락 힘줄집", "수지 굴근 활액초"),

    # --- 인대 ---
    ("Articular disc of distal radio-ulnar joint.r", "ligament", "손목 삼각연골", "삼각섬유연골(TFC, 관절원판)"),
    ("Ulnar collateral ligament of wrist joint.r", "ligament", "손목 새끼 쪽 인대", "척측측부인대"),
    ("Radial collateral ligament of wrist joint.r", "ligament", "손목 엄지 쪽 인대", "요측측부인대"),
    ("Palmar radio-ulnar ligament.r", "ligament", "노뼈-자뼈 인대(손바닥 쪽)", "장측 요척인대"),
    ("Ulnolunate ligament.r", "ligament", "자뼈-반달뼈 인대", "척골월상인대"),
    ("Ulnotriquetral ligament.r", "ligament", "자뼈-세모뼈 인대", "척골삼각인대"),
    ("Dorsal radiocarpal ligament.r", "ligament", "손등 쪽 손목 인대", "배측 요수근인대"),
    ("Dorsal intercarpal ligaments.r", "ligament", "손목뼈 사이 인대(손등 쪽)", "배측 수근간인대"),
    ("Radioscaphocapitate ligament.r", "ligament", "노뼈-손배뼈-알머리뼈 인대", "요주상유두인대"),
    ("Radiate carpal ligament.r", "ligament", "손바닥 쪽 손목 인대", "방사수근인대"),
    ("Scapholunate interosseous ligament.r", "ligament", "손배뼈-반달뼈 사이 인대", "주상월상 골간인대"),
    ("Lunotriquetral interosseous ligament.r", "ligament", "반달뼈-세모뼈 사이 인대", "월상삼각 골간인대"),
    ("Pisohamate ligament.r", "ligament", "콩알뼈-갈고리뼈 인대", "두상유구인대"),
    ("Dorsal carpometacarpal ligaments.r", "ligament", "손목-손허리뼈 인대(손등 쪽)", "배측 수근중수인대"),
    ("Palmar carpometacarpal ligaments.r", "ligament", "손목-손허리뼈 인대(손바닥 쪽)", "장측 수근중수인대"),
    ("Collateral metacarpophalangeal ligaments.r", "ligament", "손가락 첫 관절 옆 인대", "중수지절 측부인대"),
    ("Collateral interphalangeal ligaments of hand.r", "ligament", "손가락 마디 옆 인대", "지절간 측부인대"),
    ("Deep transverse metacarpal ligament.r", "ligament", "손허리뼈 연결 인대", "심횡중수인대"),
    ("Interosseous membrane of forearm.r", "ligament", "아래팔뼈 사이 막", "전완 골간막"),

    # --- 겉근육 ---
    # 수장건막(Palmar aponeurosis)은 손 전체를 장갑처럼 덮어 안이 안 보여서 뺌
    ("Palmaris longus muscle.r", "muscle_sup", "손바닥 긴 근육", "장장근"),
    ("Flexor carpi radialis.r", "muscle_sup", "손목 굽히는 근육(엄지 쪽)", "요측수근굴근"),
    ("Humeral head of flexor carpi ulnaris.r", "muscle_sup", "손목 굽히는 근육(새끼 쪽)", "척측수근굴근"),
    ("Ulnar head of flexor carpi ulnaris.r", "muscle_sup", "손목 굽히는 근육(새끼 쪽)", "척측수근굴근"),
    ("Brachioradialis muscle.r", "muscle_sup", "아래팔 바깥 굵은 근육", "완요골근"),
    ("Extensor carpi radialis longus.r", "muscle_sup", "손목 펴는 근육(엄지 쪽, 긴)", "장요측수근신근"),
    ("Extensor carpi radialis brevis.r", "muscle_sup", "손목 펴는 근육(엄지 쪽, 짧은)", "단요측수근신근"),
    ("Extensor digitorum.r", "muscle_sup", "손가락 펴는 근육", "총지신근"),
    ("Extensor digiti minimi.r", "muscle_sup", "새끼손가락 펴는 근육", "소지신근"),
    ("Humeral head of extensor carpi ulnaris.r", "muscle_sup", "손목 펴는 근육(새끼 쪽)", "척측수근신근"),
    ("Ulnar head of extensor carpi ulnaris.r", "muscle_sup", "손목 펴는 근육(새끼 쪽)", "척측수근신근"),
    ("Abductor pollicis brevis.r", "muscle_sup", "엄지 두덩 근육(벌림)", "단무지외전근"),
    ("Superficial head of flexor pollicis brevis.r", "muscle_sup", "엄지 두덩 근육(굽힘)", "단무지굴근 천두"),
    ("Abductor digiti minimi of hand.r", "muscle_sup", "새끼 두덩 근육(벌림)", "소지외전근"),
    ("Flexor digiti minimi of hand.r", "muscle_sup", "새끼 두덩 근육(굽힘)", "소지굴근"),

    # --- 속근육·힘줄 ---
    ("Abductor pollicis longus.r", "muscle_deep", "엄지 벌리는 긴 근육", "장무지외전근"),
    ("Extensor pollicis brevis.r", "muscle_deep", "엄지 펴는 근육(짧은)", "단무지신근"),
    ("Extensor pollicis longus.r", "muscle_deep", "엄지 펴는 근육(긴)", "장무지신근"),
    ("Extensor indicis.r", "muscle_deep", "검지 펴는 근육", "시지신근"),
    ("Humero-ulnar head of flexor digitorum superficialis.r", "muscle_deep", "손가락 굽히는 힘줄(얕은)", "천지굴근"),
    ("Radial head of flexor digitorum superficialis.r", "muscle_deep", "손가락 굽히는 힘줄(얕은)", "천지굴근"),
    ("Flexor digitorum profundus.r", "muscle_deep", "손가락 굽히는 힘줄(깊은)", "심지굴근"),
    ("Flexor pollicis longus.r", "muscle_deep", "엄지 굽히는 힘줄", "장무지굴근"),
    ("Pronator quadratus.r", "muscle_deep", "아래팔 돌리는 네모 근육", "방형회내근"),
    ("Opponens pollicis muscle.r", "muscle_deep", "엄지 맞대는 근육", "무지대립근"),
    ("Deep head of flexor pollicis brevis.r", "muscle_deep", "엄지 두덩 깊은 근육", "단무지굴근 심두"),
    ("Oblique head of adductor pollicis.r", "muscle_deep", "엄지 모으는 근육", "무지내전근 사두"),
    ("Transverse head of adductor pollicis.r", "muscle_deep", "엄지 모으는 근육", "무지내전근 횡두"),
    ("Opponens digiti minimi muscle of hand.r", "muscle_deep", "새끼 맞대는 근육", "소지대립근"),
    ("Lumbrical muscles of hand.r", "muscle_deep", "손바닥 작은 근육", "충양근"),
    ("Dorsal interossei muscles of hand.r", "muscle_deep", "손허리뼈 사이 근육(손등 쪽)", "배측골간근"),
    ("Palmar interossei muscles.r", "muscle_deep", "손허리뼈 사이 근육(손바닥 쪽)", "장측골간근"),
]

# 신경(곡선) 반지름(m) — 원본은 0.5mm라 너무 가늘어 보기 좋게 키움
CURVE_RADIUS = {
    "Median nerve.r": 0.0018,
    "Ulnar nerve.r": 0.0014,
    "Superficial branch of ulnar nerve.r": 0.0010,
    "Deep branch of ulnar nerve.r": 0.0009,
    "Common palmar digital branches of median nerve.r": 0.0009,
}
