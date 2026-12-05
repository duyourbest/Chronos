const SEASON_CHAPTERS = [
  {
    month: 1,
    season: "해동의 설원",
    mapName: "서리빛 오두막 외곽",
    branchA: "대지의 길(밭·물주기 보너스)",
    branchB: "탐구의 길(스탯 성장·XP 보너스)"
  },
  {
    month: 2,
    season: "해동의 설원",
    mapName: "수정 동굴 입구",
    branchA: "대지의 길(광석·자원 노드 보너스)",
    branchB: "탐구의 길(보스 정화 피해 +10%)"
  },
  {
    month: 3,
    season: "해동의 설원",
    mapName: "해동의 자작나무 숲",
    branchA: "대지의 길(연속·휴식 보너스 강화)",
    branchB: "탐구의 길(별빛 모래 획득 효율 +1)"
  },
  {
    month: 4,
    season: "새싹의 계곡",
    mapName: "바람꽃 초원",
    branchA: "도전의 길(정예·보스 피해 강화)",
    branchB: "조화의 길(컨디션 안정·휴식 강화)"
  },
  {
    month: 5,
    season: "새싹의 계곡",
    mapName: "이끼 낀 수로 유적",
    branchA: "도전의 길(연속 퀘스트 XP 보너스)",
    branchB: "조화의 길(물주기·작물 성장 보너스)"
  },
  {
    month: 6,
    season: "새싹의 계곡",
    mapName: "반딧불이 습지대",
    branchA: "도전의 길(주간 보스 약점 피해 강화)",
    branchB: "조화의 길(펫 교감·호감도 보너스)"
  },
  {
    month: 7,
    season: "태양의 군도와 고대 유적",
    mapName: "산호빛 해안 공방",
    branchA: "풍요의 길(코인 획득·상한 보너스)",
    branchB: "보상의 길(쿠폰·유물 해금 효율 강화)"
  },
  {
    month: 8,
    season: "태양의 군도와 고대 유적",
    mapName: "태양 시계의 신전",
    branchA: "풍요의 길(자원 노드 채집 보너스)",
    branchB: "보상의 길(퀘스트 XP 보너스 +10%)"
  },
  {
    month: 9,
    season: "태양의 군도와 고대 유적",
    mapName: "구름다리 협곡",
    branchA: "풍요의 길(작물 수확 코인 보너스)",
    branchB: "보상의 길(보스 처치 보상 강화)"
  },
  {
    month: 10,
    season: "황금 숲과 별빛 성소",
    mapName: "호박빛 단풍 숲",
    branchA: "도약의 길(고강도 도전·성장 가속)",
    branchB: "영원의 길(스탯·스냅샷 기록 심화)"
  },
  {
    month: 11,
    season: "황금 숲과 별빛 성소",
    mapName: "고요한 온천 설산",
    branchA: "도약의 길(휴식·회복 리듬 강화)",
    branchB: "영원의 길(약점 보너스·XP 심화)"
  },
  {
    month: 12,
    season: "황금 숲과 별빛 성소",
    mapName: "대시계탑 별빛 성소",
    branchA: "도약의 길(새 해 루틴·전직 준비)",
    branchB: "영원의 길(12개월 여정 완성 기록)"
  }
];

const COACH_PERSONAS = [
  {
    id: "serena",
    role: "시계탑의 현자",
    name: "세레나",
    advice: "오늘 컨디션에 맞춰 감당 가능한 퀘스트부터 출정하세요. 가장 낮은 스탯을 공략하면 약점 보너스가 붙습니다."
  },
  {
    id: "mariel",
    role: "원예가",
    name: "마리엘",
    advice: "일일 퀘스트를 1개 끝낼 때마다 물 1통이 차오릅니다. 작물은 시들지 않으니 편한 날에 돌보면 됩니다."
  },
  {
    id: "norr",
    role: "대장장이",
    name: "노르트",
    advice: "정화된 자원 노드와 주간 보스 공략으로 공방 기반을 다지세요. 무리하지 않고 꾸준히 두드리는 게 핵심입니다."
  },
  {
    id: "lucas",
    role: "방랑 상인",
    name: "루카스",
    advice: "퀘스트로 모은 코인은 현실의 카페나 작은 보상 쿠폰으로 바꿔 쓰세요. 현실 행동이 주인공입니다."
  }
];

const WorldEvents = {
  getChapter(monthNum = 1) {
    const m = Math.max(1, Math.min(12, Number(monthNum || 1)));
    return SEASON_CHAPTERS[m - 1];
  },

  getCoach(coachId) {
    return COACH_PERSONAS.find((c) => c.id === coachId) || COACH_PERSONAS[0];
  },

  getNextCoach(coachId) {
    const idx = COACH_PERSONAS.findIndex((c) => c.id === coachId);
    return COACH_PERSONAS[(idx + 1) % COACH_PERSONAS.length];
  },

  createWeeklySnapshot(state, noteText = "") {
    const statsCopy = {};
    if (typeof ALL_STAT_KEYS !== "undefined") {
      ALL_STAT_KEYS.forEach((k) => {
        statsCopy[k] = Number((state.stats && state.stats[k]) || 0);
      });
    }
    const totalStat = Object.values(statsCopy).reduce((a, b) => a + Number(b || 0), 0);
    return {
      weekIndex: Math.max(1, Math.ceil((state.dayCount || 1) / 7)),
      dayCount: state.dayCount || 1,
      monthNum: state.monthNum || 1,
      level: state.level || 1,
      xp: state.xp || 0,
      coins: state.coins || 0,
      streakDays: state.streakDays || 0,
      totalStat: Number(totalStat.toFixed(2)),
      stats: statsCopy,
      note: String(noteText || "").trim() || "주간 회고 스냅샷 기록"
    };
  },

  formatSnapshotComparison(snapshots = []) {
    if (!Array.isArray(snapshots) || snapshots.length === 0) {
      return "저장된 주간 리뷰 스냅샷이 아직 없습니다.";
    }
    const latest = snapshots[snapshots.length - 1];
    const prev = snapshots.length >= 2 ? snapshots[snapshots.length - 2] : null;
    const baseLine =
      "최근 스냅샷 [W" + latest.weekIndex + " · D" + latest.dayCount + "]: Lv." + latest.level +
      " · 스탯합 " + latest.totalStat + " · 연속 " + latest.streakDays + "일";
    if (!prev) {
      return baseLine + "\n비교 대상: 첫 스냅샷 기록됨 (" + latest.note + ")";
    }
    const statDiff = Number((latest.totalStat - prev.totalStat).toFixed(2));
    const lvDiff = latest.level - prev.level;
    const sign = statDiff >= 0 ? "+" : "";
    return (
      baseLine +
      "\n지난 스냅샷(W" + prev.weekIndex + ") 대비: Lv " + (lvDiff >= 0 ? "+" : "") + lvDiff +
      ", 스탯합 " + sign + statDiff + " (" + latest.note + ")"
    );
  }
};
