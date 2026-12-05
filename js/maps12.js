const WORLD_MAPS = [
  { id: 1, key: "frost_cabin_outskirts", name: "서리빛 오두막 외곽 (1월)", season: "해동의 설원", monthUnlock: 1, themeColor: "#2c3d2f", prevId: null, nextId: 2, cropName: "해살 새싹", growDaysReq: 3, sellCoins: 4 },
  { id: 2, key: "crystal_cave_entry", name: "수정 동굴 입구 (2월)", season: "해동의 설원", monthUnlock: 2, themeColor: "#2c3c47", prevId: 1, nextId: 3, cropName: "이슬 순무", growDaysReq: 3, sellCoins: 5 },
  { id: 3, key: "thaw_birch_woods", name: "해동의 자작나무 숲 (3월)", season: "해동의 설원", monthUnlock: 3, themeColor: "#33472c", prevId: 2, nextId: 4, cropName: "자작 새싹", growDaysReq: 5, sellCoins: 7 },
  { id: 4, key: "windflower_meadow", name: "바람꽃 초원 (4월)", season: "새싹의 계곡", monthUnlock: 4, themeColor: "#2b4229", prevId: 3, nextId: 5, cropName: "바람꽃 허브", growDaysReq: 5, sellCoins: 8 },
  { id: 5, key: "moss_canal_ruins", name: "이끼 낀 수로 유적 (5월)", season: "새싹의 계곡", monthUnlock: 5, themeColor: "#25382e", prevId: 4, nextId: 6, cropName: "유적 고사리", growDaysReq: 5, sellCoins: 9 },
  { id: 6, key: "firefly_wetlands", name: "반딧불이 습지대 (6월)", season: "새싹의 계곡", monthUnlock: 6, themeColor: "#223b38", prevId: 5, nextId: 7, cropName: "반딧불 연꽃", growDaysReq: 7, sellCoins: 11 },
  { id: 7, key: "coral_coast_workshop", name: "산호빛 해안 공방 (7월)", season: "태양의 군도와 고대 유적", monthUnlock: 7, themeColor: "#243b42", prevId: 6, nextId: 8, cropName: "산호 열매", growDaysReq: 7, sellCoins: 12 },
  { id: 8, key: "sundial_sanctuary", name: "태양 시계의 신전 (8월)", season: "태양의 군도와 고대 유적", monthUnlock: 8, themeColor: "#423322", prevId: 7, nextId: 9, cropName: "태양 뿌리", growDaysReq: 7, sellCoins: 13 },
  { id: 9, key: "cloudbridge_canyon", name: "구름다리 협곡 (9월)", season: "태양의 군도와 고대 유적", monthUnlock: 9, themeColor: "#2c3647", prevId: 8, nextId: 10, cropName: "구름 허브", growDaysReq: 7, sellCoins: 14 },
  { id: 10, key: "pumpkin_maple_forest", name: "호박빛 단풍 숲 (10월)", season: "황금 숲과 별빛 성소", monthUnlock: 10, themeColor: "#422b1e", prevId: 9, nextId: 11, cropName: "호박 열매", growDaysReq: 7, sellCoins: 15 },
  { id: 11, key: "quiet_hotspring_peak", name: "고요한 온천 설산 (11월)", season: "황금 숲과 별빛 성소", monthUnlock: 11, themeColor: "#253442", prevId: 10, nextId: 12, cropName: "온천 뿌리", growDaysReq: 7, sellCoins: 17 },
  { id: 12, key: "great_clock_star_sanctum", name: "대시계탑 별빛 성소 (12월)", season: "황금 숲과 별빛 성소", monthUnlock: 12, themeColor: "#383022", prevId: 11, nextId: null, cropName: "별빛 열매", growDaysReq: 7, sellCoins: 20 }
];

function getMapById(id) {
  return WORLD_MAPS.find((m) => m.id === id) || WORLD_MAPS[0];
}
