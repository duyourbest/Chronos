const COACH_ROSTER = [
  { id: "serena", name: "세레나", role: "리듬 코치", advice: "완벽보다 연속성이 먼저야. 오늘 하나만 끝내도 충분해." },
  { id: "orion", name: "오리온", role: "전략 코치", advice: "약점 스탯을 건드리면 성장 곡선이 훨씬 가팔라져." },
  { id: "mira", name: "미라", role: "회복 코치", advice: "힘든 날엔 기준을 낮추고 에너지를 아끼는 게 실력이야." }
];

const CHAPTER_EVENTS = [
  { month: 1, season: "한겨울", mapName: "시계탑 언덕", branchA: "새벽 기상 집중", branchB: "여유로운 루틴 정착" },
  { month: 2, season: "늦겨울", mapName: "해빙의 밭", branchA: "작물·성장 중심", branchB: "보스 공략 집중" },
  { month: 3, season: "초봄", mapName: "새싹 갈림길", branchA: "스탯 균형 투자", branchB: "별빛 모래 수급" },
  { month: 4, season: "봄", mapName: "벚꽃 공방", branchA: "대장간·보스 강화", branchB: "공방 자원 축적" },
  { month: 5, season: "늦봄", mapName: "신록의 능선", branchA: "약점 스탯 정면 돌파", branchB: "강점 스탯 극대화" },
  { month: 6, season: "초여름", mapName: "한낮의 광장", branchA: "고강도 출정 위주", branchB: "에너지 관리 중심" },
  { month: 7, season: "한여름", mapName: "여름 호숫가", branchA: "주간 코인 상한 확장", branchB: "회고·정비 집중" },
  { month: 8, season: "늦여름", mapName: "황금 들판", branchA: "수확·농사 효율", branchB: "퀘스트 XP 10% 추가" },
  { month: 9, season: "초가을", mapName: "가을 바람길", branchA: "핵심 과제 몰입", branchB: "최소 기준 유지" },
  { month: 10, season: "가을", mapName: "단풍 협약숲", branchA: "동반수 교감 집중", branchB: "보스 토벌 가속" },
  { month: 11, season: "늦가을", mapName: "서리 성벽", branchA: "기록·일지 축적", branchB: "꾸준함 방어" },
  { month: 12, season: "겨울", mapName: "겨울 별빛터", branchA: "연간 성취 정리", branchB: "새해 루틴 설계" }
];

const WorldEvents = {
  getChapter(monthNum) {
    const m = Math.max(1, Math.min(12, Number(monthNum || 1)));
    return CHAPTER_EVENTS[m - 1] || CHAPTER_EVENTS[0];
  },

  getCoach(coachId) {
    return COACH_ROSTER.find((c) => c.id === coachId) || COACH_ROSTER[0];
  },

  getNextCoach(coachId) {
    const idx = COACH_ROSTER.findIndex((c) => c.id === coachId);
    return COACH_ROSTER[(idx + 1) % COACH_ROSTER.length];
  },

  createWeeklySnapshot(state, noteText = "") {
    const avgStat = Number(
      (STAT_KEYS.reduce((a, k) => a + Number((state.stats && state.stats[k]) || 0), 0) / STAT_KEYS.length).toFixed(2)
    );
    return {
      weekIndex: ((state.world && state.world.weeklySnapshots && state.world.weeklySnapshots.length) || 0) + 1,
      dayCount: state.dayCount,
      monthNum: state.monthNum,
      level: state.level,
      streakDays: state.streakDays,
      avgStat,
      note: String(noteText || "").trim()
    };
  },

  formatSnapshotComparison(snapshots) {
    if (!Array.isArray(snapshots) || snapshots.length === 0) {
      return "주간 리뷰 스냅샷: 아직 저장된 기록이 없습니다.";
    }
    const latest = snapshots[snapshots.length - 1];
    if (snapshots.length === 1) {
      return "W" + latest.weekIndex + " (Day " + latest.dayCount + ") · Lv." + latest.level + " · 평균 스탯 " + latest.avgStat;
    }
    const prev = snapshots[snapshots.length - 2];
    const diff = Number((latest.avgStat - prev.avgStat).toFixed(2));
    return (
      "W" + latest.weekIndex + " vs W" + prev.weekIndex +
      " · 평균 스탯 " + latest.avgStat + " (" + (diff >= 0 ? "+" : "") + diff + ")" +
      " · 연속 " + latest.streakDays + "일"
    );
  }
};
