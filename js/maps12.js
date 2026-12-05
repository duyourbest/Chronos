const MAPS_12 = [
  { id: 1, name: "시계탑 언덕", season: "1월 · 한겨울", cropName: "서리무", growDaysReq: 3, themeColor: "#1d2a24", prevId: null, nextId: 2 },
  { id: 2, name: "해빙의 밭", season: "2월 · 늦겨울", cropName: "봄보리", growDaysReq: 3, themeColor: "#1e2d25", prevId: 1, nextId: 3 },
  { id: 3, name: "새싹 갈림길", season: "3월 · 초봄", cropName: "냉이꽃", growDaysReq: 3, themeColor: "#203326", prevId: 2, nextId: 4 },
  { id: 4, name: "벚꽃 공방", season: "4월 · 봄", cropName: "벚꽃잎", growDaysReq: 3, themeColor: "#292731", prevId: 3, nextId: 5 },
  { id: 5, name: "신록의 능선", season: "5월 · 늦봄", cropName: "새순차", growDaysReq: 3, themeColor: "#1d3324", prevId: 4, nextId: 6 },
  { id: 6, name: "한낮의 광장", season: "6월 · 초여름", cropName: "황금밀", growDaysReq: 3, themeColor: "#2d2c1d", prevId: 5, nextId: 7 },
  { id: 7, name: "여름 호숫가", season: "7월 · 한여름", cropName: "연꽃열매", growDaysReq: 3, themeColor: "#1a2d33", prevId: 6, nextId: 8 },
  { id: 8, name: "황금 들판", season: "8월 · 늦여름", cropName: "태양호박", growDaysReq: 3, themeColor: "#2e281b", prevId: 7, nextId: 9 },
  { id: 9, name: "가을 바람길", season: "9월 · 초가을", cropName: "가을밤", growDaysReq: 3, themeColor: "#2b231c", prevId: 8, nextId: 10 },
  { id: 10, name: "단풍 협약숲", season: "10월 · 가을", cropName: "단풍버섯", growDaysReq: 3, themeColor: "#301f1d", prevId: 9, nextId: 11 },
  { id: 11, name: "서리 성벽", season: "11월 · 늦가을", cropName: "은빛감자", growDaysReq: 3, themeColor: "#1c2530", prevId: 10, nextId: 12 },
  { id: 12, name: "겨울 별빛터", season: "12월 · 겨울", cropName: "별빛베리", growDaysReq: 3, themeColor: "#182230", prevId: 11, nextId: null }
];

function getMapById(id) {
  const num = Number(id || 1);
  return MAPS_12.find((m) => m.id === num) || MAPS_12[0];
}
