const WORLD_MAPS = [
  {
    id: 1,
    key: "chronos_square",
    name: "크로노스 광장",
    monthUnlock: 1,
    themeColor: "#2c3d2f",
    prevId: null,
    nextId: 2,
    crop: { id: "sun_sprout", name: "해살 새싹", baseDays: 2, sellGold: 25 },
    fishPool: [
      { id: "pond_minnow", name: "은빛 버들치", rarity: 1, gold: 18 },
      { id: "clock_carp", name: "태엽 붕어", rarity: 2, gold: 45 }
    ],
    monster: {
      name: "먼지 태엽벌레",
      maxHp: 40,
      baseAtk: 6,
      drops: ["구리 나사", "새싹 씨앗"]
    }
  },
  {
    id: 2,
    key: "dew_farmland",
    name: "이슬 밭터",
    monthUnlock: 1,
    themeColor: "#33472c",
    prevId: 1,
    nextId: 3,
    crop: { id: "dew_turnip", name: "이슬 순무", baseDays: 2, sellGold: 32 },
    fishPool: [
      { id: "reed_loach", name: "갈대 미꾸라지", rarity: 1, gold: 22 },
      { id: "dew_trout", name: "이슬 송어", rarity: 2, gold: 52 }
    ],
    monster: {
      name: "진흙 두더지",
      maxHp: 55,
      baseAtk: 8,
      drops: ["비옥한 흙덩이", "순무 씨앗"]
    }
  },
  {
    id: 3,
    key: "mist_pond",
    name: "안개 낚시터",
    monthUnlock: 2,
    themeColor: "#243b42",
    prevId: 2,
    nextId: 4,
    crop: { id: "mist_reed_herb", name: "안개 갈대풀", baseDays: 3, sellGold: 42 },
    fishPool: [
      { id: "mist_perch", name: "안개 농어", rarity: 1, gold: 28 },
      { id: "lantern_eel", name: "등불 장어", rarity: 3, gold: 85 }
    ],
    monster: {
      name: "물안개 게",
      maxHp: 70,
      baseAtk: 10,
      drops: ["단단한 갑각", "미끼 조각"]
    }
  },
  {
    id: 4,
    key: "quartz_shaft",
    name: "석영 갱도",
    monthUnlock: 3,
    themeColor: "#2b2838",
    prevId: 3,
    nextId: 5,
    crop: { id: "cave_moss_root", name: "동굴 이끼뿌리", baseDays: 3, sellGold: 50 },
    fishPool: [
      { id: "blind_goby", name: "동굴 망둥어", rarity: 1, gold: 34 },
      { id: "quartz_fin", name: "석영 지느러미어", rarity: 3, gold: 95 }
    ],
    monster: {
      name: "석영 슬라임",
      maxHp: 90,
      baseAtk: 12,
      drops: ["석영 파편", "젤리 핵"]
    }
  },
  {
    id: 5,
    key: "moss_ruins",
    name: "이끼 유적",
    monthUnlock: 4,
    themeColor: "#25382e",
    prevId: 4,
    nextId: 6,
    crop: { id: "ruin_fern", name: "유적 고사리", baseDays: 3, sellGold: 62 },
    fishPool: [
      { id: "moss_catfish", name: "이끼 메기", rarity: 2, gold: 55 },
      { id: "rune_koi", name: "룬 비단잉어", rarity: 3, gold: 115 }
    ],
    monster: {
      name: "이끼 골렘",
      maxHp: 115,
      baseAtk: 15,
      drops: ["고대 이끼돌", "유적 코어"]
    }
  },
  {
    id: 6,
    key: "amber_orchard",
    name: "호박빛 과수원",
    monthUnlock: 5,
    themeColor: "#423322",
    prevId: 5,
    nextId: 7,
    crop: { id: "amber_berry", name: "호박 열매", baseDays: 4, sellGold: 78 },
    fishPool: [
      { id: "amber_crucian", name: "호박 붕어", rarity: 2, gold: 64 },
      { id: "resin_pike", name: "수액 강꼬치", rarity: 3, gold: 130 }
    ],
    monster: {
      name: "호박 수액벌",
      maxHp: 135,
      baseAtk: 17,
      drops: ["황금 수액", "호박 씨앗"]
    }
  },
  {
    id: 7,
    key: "whisper_woods",
    name: "속삭임 숲",
    monthUnlock: 6,
    themeColor: "#1f3329",
    prevId: 6,
    nextId: 8,
    crop: { id: "moon_clover", name: "달빛 클로버", baseDays: 4, sellGold: 95 },
    fishPool: [
      { id: "whisper_dace", name: "속삭임 황어", rarity: 2, gold: 75 },
      { id: "silver_pike", name: "은빛 창꼬치", rarity: 4, gold: 165 }
    ],
    monster: {
      name: "그림자 여우정령",
      maxHp: 160,
      baseAtk: 20,
      drops: ["그림자 깃털", "달빛 이슬"]
    }
  },
  {
    id: 8,
    key: "cinder_foundry",
    name: "잿불 용광로",
    monthUnlock: 7,
    themeColor: "#3d2420",
    prevId: 7,
    nextId: 9,
    crop: { id: "cinder_pepper", name: "잿불 고추", baseDays: 4, sellGold: 115 },
    fishPool: [
      { id: "magma_tetra", name: "열기 잉어", rarity: 2, gold: 88 },
      { id: "cinder_ray", name: "잿불 가오리", rarity: 4, gold: 190 }
    ],
    monster: {
      name: "잿불 철갑기사",
      maxHp: 190,
      baseAtk: 24,
      drops: ["달군 철괴", "잿불 핵"]
    }
  },
  {
    id: 9,
    key: "frost_basin",
    name: "서리 분지",
    monthUnlock: 8,
    themeColor: "#223647",
    prevId: 8,
    nextId: 10,
    crop: { id: "frost_mint", name: "서리 박하", baseDays: 4, sellGold: 138 },
    fishPool: [
      { id: "ice_smelt", name: "얼음 빙어", rarity: 2, gold: 102 },
      { id: "glacier_sturgeon", name: "빙하 철갑상어", rarity: 4, gold: 220 }
    ],
    monster: {
      name: "서리 결정늑대",
      maxHp: 220,
      baseAtk: 27,
      drops: ["서리 결정", "백은 털"]
    }
  },
  {
    id: 10,
    key: "starlight_marsh",
    name: "별빛 습지",
    monthUnlock: 9,
    themeColor: "#232942",
    prevId: 9,
    nextId: 11,
    crop: { id: "star_lotus", name: "별빛 연꽃", baseDays: 5, sellGold: 165 },
    fishPool: [
      { id: "star_guppy", name: "별빛 송사리", rarity: 3, gold: 125 },
      { id: "nebula_angler", name: "성운 아귀", rarity: 4, gold: 260 }
    ],
    monster: {
      name: "별빛 늪두꺼비",
      maxHp: 255,
      baseAtk: 31,
      drops: ["별가루 진흙", "연꽃 씨방"]
    }
  },
  {
    id: 11,
    key: "void_altar",
    name: "심연 제단",
    monthUnlock: 10,
    themeColor: "#2a1e38",
    prevId: 10,
    nextId: 12,
    crop: { id: "void_truffle", name: "심연 송로", baseDays: 5, sellGold: 200 },
    fishPool: [
      { id: "void_lamprey", name: "심연 칠성장어", rarity: 3, gold: 150 },
      { id: "abyss_leviathan", name: "심연 지느러미룡", rarity: 5, gold: 340 }
    ],
    monster: {
      name: "심연 파수꾼",
      maxHp: 300,
      baseAtk: 36,
      drops: ["심연 조각", "봉인 인장"]
    }
  },
  {
    id: 12,
    key: "chronos_sanctum",
    name: "크로노스 성소",
    monthUnlock: 11,
    themeColor: "#383022",
    prevId: 11,
    nextId: null,
    crop: { id: "chronos_apple", name: "시간수 사과", baseDays: 5, sellGold: 260 },
    fishPool: [
      { id: "hour_salmon", name: "모래시계 연어", rarity: 4, gold: 210 },
      { id: "chronos_dragonfish", name: "크로노스 용어", rarity: 5, gold: 450 }
    ],
    monster: {
      name: "시간의 수호자",
      maxHp: 360,
      baseAtk: 42,
      drops: ["시간의 톱니", "성소 정수의 파편"]
    }
  }
];

function getMapById(id) {
  return WORLD_MAPS.find((m) => m.id === id) || WORLD_MAPS[0];
}
