const WORLD_MAPS = [
  { id: 1, key: "chronos_square", name: "크로노스 광장", monthUnlock: 1, themeColor: "#2c3d2f", prevId: null, nextId: 2, cropName: "해살 새싹", growDaysReq: 3, sellCoins: 4 },
  { id: 2, key: "dew_farmland", name: "이슬 밭터", monthUnlock: 1, themeColor: "#33472c", prevId: 1, nextId: 3, cropName: "이슬 순무", growDaysReq: 3, sellCoins: 5 },
  { id: 3, key: "mist_pond", name: "안개 호숫가", monthUnlock: 2, themeColor: "#243b42", prevId: 2, nextId: 4, cropName: "안개 허브", growDaysReq: 5, sellCoins: 7 },
  { id: 4, key: "quartz_shaft", name: "깊은 석영 갱도", monthUnlock: 3, themeColor: "#2b2838", prevId: 3, nextId: 5, cropName: "석영 뿌리", growDaysReq: 5, sellCoins: 8 },
  { id: 5, key: "moss_ruins", name: "이끼 유적", monthUnlock: 4, themeColor: "#25382e", prevId: 4, nextId: 6, cropName: "유적 고사리", growDaysReq: 5, sellCoins: 9 },
  { id: 6, key: "amber_orchard", name: "호박빛 과수원", monthUnlock: 5, themeColor: "#423322", prevId: 5, nextId: 7, cropName: "호박 열매", growDaysReq: 7, sellCoins: 11 },
  { id: 7, key: "whisper_woods", name: "속삭임 숲", monthUnlock: 6, themeColor: "#1f3329", prevId: 6, nextId: 8, cropName: "달빛 클로버", growDaysReq: 7, sellCoins: 12 },
  { id: 8, key: "cinder_foundry", name: "잿불 공방", monthUnlock: 7, themeColor: "#3d2420", prevId: 7, nextId: 9, cropName: "잿불 고추", growDaysReq: 7, sellCoins: 13 },
  { id: 9, key: "frost_basin", name: "서리 분지", monthUnlock: 8, themeColor: "#223647", prevId: 8, nextId: 10, cropName: "서리 박하", growDaysReq: 7, sellCoins: 14 },
  { id: 10, key: "starlight_marsh", name: "별빛 습지", monthUnlock: 9, themeColor: "#232942", prevId: 9, nextId: 11, cropName: "별빛 연꽃", growDaysReq: 7, sellCoins: 15 },
  { id: 11, key: "void_altar", name: "심연 제단", monthUnlock: 10, themeColor: "#2a1e38", prevId: 10, nextId: 12, cropName: "심연 송로", growDaysReq: 7, sellCoins: 17 },
  { id: 12, key: "chronos_sanctum", name: "크로노스 성소", monthUnlock: 11, themeColor: "#383022", prevId: 11, nextId: null, cropName: "시간수 열매", growDaysReq: 7, sellCoins: 20 }
];

function getMapById(id) {
  return WORLD_MAPS.find((m) => m.id === id) || WORLD_MAPS[0];
}
