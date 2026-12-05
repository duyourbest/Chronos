const STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental"];
const ALL_STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental", "custom"];

const STAT_LABELS = {
  health: "체력",
  beauty: "외모",
  intellect: "지력",
  career: "커리어",
  wealth: "재력",
  mental: "멘탈",
  custom: "커스텀"
};

const STAT_SUBSKILLS = {
  health: "근력·심폐·식단·수면",
  beauty: "피부·헤어·자세·스타일",
  intellect: "독서·영어·글쓰기·학습",
  career: "성과 과제·집중 블록·역량",
  wealth: "지출 점검·저축·재무 루틴",
  mental: "감정 회복·명상·수면 습관",
  custom: "나만의 개인 루틴"
};

const CONDITION_SPECS = {
  good: { key: "good", label: "좋음", maxEnergy: 5, minQuestsForDay: 5, xpMult: 1.15, dropBonus: 0.1 },
  normal: { key: "normal", label: "보통", maxEnergy: 4, minQuestsForDay: 4, xpMult: 1.0, dropBonus: 0.0 },
  hard: { key: "hard", label: "힘듦", maxEnergy: 2, minQuestsForDay: 2, xpMult: 1.1, dropBonus: 0.05 }
};

const FormulaCore = {
  getConditionSpec(cond) {
    return CONDITION_SPECS[cond] || CONDITION_SPECS.normal;
  },

  requiredXpForLevel(level) {
    const lv = Math.max(1, Number(level || 1));
    return Math.round(42 + (lv - 1) * 18);
  },

  getWeakestStatKey(stats) {
    const obj = stats || {};
    let weak = STAT_KEYS[0];
    let minVal = Number(obj[weak] ?? 0);
    STAT_KEYS.forEach((k) => {
      const v = Number(obj[k] ?? 0);
      if (v < minVal) {
        minVal = v;
        weak = k;
      }
    });
    return weak;
  },

  getAppearanceStage(val) {
    const v = Number(val || 0);
    if (v >= 8.5) return 5;
    if (v >= 6.5) return 4;
    if (v >= 4.5) return 3;
    if (v >= 2.8) return 2;
    return 1;
  },

  getAuraGrade(stats) {
    const avg = STAT_KEYS.reduce((acc, k) => acc + Number((stats && stats[k]) || 0), 0) / STAT_KEYS.length;
    if (avg >= 8.0) return "찬란한 황금 오라";
    if (avg >= 6.0) return "선명한 비취 오라";
    if (avg >= 4.0) return "맑은 새벽 오라";
    if (avg >= 2.5) return "잔잔한 미풍 오라";
    return "여명의 씨앗";
  },

  computeStatGain(currentVal, baseGain) {
    const cur = Number(currentVal || 0);
    const dimFactor = Math.max(0.35, 1 - cur / 14);
    return Number((Number(baseGain || 0.25) * dimFactor).toFixed(2));
  },

  computeQuestXp(quest, stats, condition, isElite) {
    const condSpec = this.getConditionSpec(condition);
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest && quest.stat === weakKey;
    const base = Number((quest && quest.baseXp) || 10) * (isElite ? 1.6 : 1.0);
    const weakMult = isWeak ? 1.25 : 1.0;
    return {
      xp: base * condSpec.xpMult * weakMult,
      isWeak
    };
  },

  computeBossDamage(quest, stats, isElite) {
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest && quest.stat === weakKey;
    const statVal = Number((stats && stats[quest && quest.stat]) || 2);
    const raw = (Number((quest && quest.bossDmg) || 12) + statVal * 1.4) * (isElite ? 1.5 : 1.0) * (isWeak ? 1.5 : 1.0);
    return {
      dmg: Math.round(raw),
      isWeak
    };
  }
};
