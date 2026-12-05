var MAPS_12 = [
  { id: 1, name: "새싹 여명 초원", season: "봄", cropName: "이슬보리", growDaysReq: 2, themeColor: "#243b2a", prevId: null, nextId: 2 },
  { id: 2, name: "꽃바람 개울가", season: "봄", cropName: "봄꽃무", growDaysReq: 2, themeColor: "#263f33", prevId: 1, nextId: 3 },
  { id: 3, name: "향기 과수원 언덕", season: "봄", cropName: "꿀사과", growDaysReq: 3, themeColor: "#2c4228", prevId: 2, nextId: 4 },
  { id: 4, name: "햇살 밀밭 고원", season: "여름", cropName: "황금밀", growDaysReq: 2, themeColor: "#3b3a22", prevId: 3, nextId: 5 },
  { id: 5, name: "청량 해안 모래밭", season: "여름", cropName: "바다멜론", growDaysReq: 3, themeColor: "#1f3842", prevId: 4, nextId: 6 },
  { id: 6, name: "별빛 반딧불 숲", season: "여름", cropName: "달빛버섯", growDaysReq: 3, themeColor: "#1e2f3d", prevId: 5, nextId: 7 },
  { id: 7, name: "단풍 호박 논", season: "가을", cropName: "단풍호박", growDaysReq: 2, themeColor: "#422c1d", prevId: 6, nextId: 8 },
  { id: 8, name: "밤나무 오솔길", season: "가을", cropName: "군밤콩", growDaysReq: 2, themeColor: "#3b291e", prevId: 7, nextId: 9 },
  { id: 9, name: "황혼 포도원", season: "가을", cropName: "노을포도", growDaysReq: 3, themeColor: "#382233", prevId: 8, nextId: 10 },
  { id: 10, name: "서리 내린 밭골", season: "겨울", cropName: "서리배추", growDaysReq: 2, themeColor: "#22313d", prevId: 9, nextId: 11 },
  { id: 11, name: "은빛 눈꽃 계곡", season: "겨울", cropName: "눈꽃인삼", growDaysReq: 3, themeColor: "#253547", prevId: 10, nextId: 12 },
  { id: 12, name: "크로노스 종소리 성소", season: "겨울", cropName: "시간열매", growDaysReq: 3, themeColor: "#2b2842", prevId: 11, nextId: null }
];

function getMapById(id) {
  const num = Number(id || 1);
  return MAPS_12.find((m) => m.id === num) || MAPS_12[0];
}

if (typeof window !== "undefined") {
  window.MAPS_12 = MAPS_12;
  window.getMapById = getMapById;
}
