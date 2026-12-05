var CHAPTER_EVENTS = [
  { month: 1, season: "봄", mapName: "새싹 여명 초원", branchA: "이슬밭 개간(+작물성장)", branchB: "새벽 루틴 다짐(XP+10%)" },
  { month: 2, season: "봄", mapName: "꽃바람 개울가", branchA: "개울가 산책", branchB: "집중 정화 훈련(보스+10%)" },
  { month: 3, season: "봄", mapName: "향기 과수원 언덕", branchA: "과수원 수확제", branchB: "별빛 모래 채집(모래+1)" },
  { month: 4, season: "여름", mapName: "햇살 밀밭 고원", branchA: "정오 맹공(보스+10%)", branchB: "그늘 휴식 정비" },
  { month: 5, season: "여름", mapName: "청량 해안 모래밭", branchA: "파도 러닝", branchB: "바닷바람 명상" },
  { month: 6, season: "여름", mapName: "별빛 반딧불 숲", branchA: "반딧불 채집", branchB: "야간 독서 시간" },
  { month: 7, season: "가을", mapName: "단풍 호박 논", branchA: "풍년 장터(코인상한+2)", branchB: "가을 추수 준비" },
  { month: 8, season: "가을", mapName: "밤나무 오솔길", branchA: "오솔길 산책", branchB: "집중 몰입 주간(XP+10%)" },
  { month: 9, season: "가을", mapName: "황혼 포도원", branchA: "포도 양조 공방", branchB: "노을 감사 일기" },
  { month: 10, season: "겨울", mapName: "서리 내린 밭골", branchA: "온실 보온 작업", branchB: "겨울 식단 관리" },
  { month: 11, season: "겨울", mapName: "은빛 눈꽃 계곡", branchA: "눈꽃 등반", branchB: "따뜻한 차 휴식" },
  { month: 12, season: "겨울", mapName: "크로노스 종소리 성소", branchA: "새해 계획 각인", branchB: "한 해 회고 종소리" }
];

var COACH_LIST = [
  { id: "serena", name: "세레나", role: "루틴 코치", advice: "작은 1개라도 오늘 끝내면 흐름이 살아납니다." },
  { id: "orion", name: "오리온", role: "전투·도전 코치", advice: "가장 약한 스탯 퀘스트를 노리면 보스 피해가 1.5배가 됩니다." },
  { id: "mira", name: "미라", role: "거점·회복 코치", advice: "힘듦 컨디션일 때는 에너지를 아끼고 무리하지 마세요." }
];

var WorldEvents = {
  getChapter(monthNum) {
    const m = Math.max(1, Math.min(12, Number(monthNum || 1)));
    return CHAPTER_EVENTS.find((c) => c.month === m) || CHAPTER_EVENTS[0];
  },

  getCoach(coachId) {
    return COACH_LIST.find((c) => c.id === coachId) || COACH_LIST[0];
  },

  getNextCoach(currentId) {
    const idx = COACH_LIST.findIndex((c) => c.id === currentId);
    return COACH_LIST[(idx + 1) % COACH_LIST.length];
  },

  createWeeklySnapshot(state, noteText) {
    const s = state || {};
    const prev = (s.world && s.world.weeklySnapshots) || [];
    const weekIndex = prev.length + 1;
    return {
      weekIndex,
      dayCount: s.dayCount || 1,
      level: s.level || 1,
      coins: s.coins || 0,
      note: String(noteText || "").trim()
    };
  },

  formatSnapshotComparison(snapshots) {
    const list = Array.isArray(snapshots) ? snapshots : [];
    if (!list.length) return "주간 스냅샷: 아직 없음";
    const last = list[list.length - 1];
    if (list.length === 1) {
      return "W" + last.weekIndex + " (D" + last.dayCount + " · Lv." + last.level + " · " + last.coins + "C)";
    }
    const prev = list[list.length - 2];
    const lvDiff = Number(last.level || 1) - Number(prev.level || 1);
    const coinDiff = Number(last.coins || 0) - Number(prev.coins || 0);
    return (
      "W" + last.weekIndex + " vs W" + prev.weekIndex +
      " (Lv " + (lvDiff >= 0 ? "+" : "") + lvDiff + ", 코인 " + (coinDiff >= 0 ? "+" : "") + coinDiff + "C)"
    );
  }
};

if (typeof window !== "undefined") {
  window.CHAPTER_EVENTS = CHAPTER_EVENTS;
  window.COACH_LIST = COACH_LIST;
  window.WorldEvents = WorldEvents;
}
