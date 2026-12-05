var STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental"];
var ALL_STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental", "custom"];

var STAT_LABELS = {
  health: "체력",
  beauty: "외모",
  intellect: "지력",
  career: "커리어",
  wealth: "재력",
  mental: "멘탈",
  custom: "커스텀"
};

var STAT_SUBSKILLS = {
  health: "운동·수면·식단·지구력",
  beauty: "피부·자세·헤어·정돈",
  intellect: "독서·학습·사고력·기록",
  career: "실행력·프로젝트·전문성",
  wealth: "예산·저축·소비 통제",
  mental: "집중·감정회복·평정심",
  custom: "나만의 핵심 루틴"
};

var CONDITION_SPECS = {
  good: { id: "good", label: "좋음", maxEnergy: 5, minQuestsForDay: 2, xpMult: 1.15, dropBonus: 0.1 },
  normal: { id: "normal", label: "보통", maxEnergy: 4, minQuestsForDay: 1, xpMult: 1.0, dropBonus: 0.0 },
  hard: { id: "hard", label: "힘듦", maxEnergy: 2, minQuestsForDay: 1, xpMult: 1.1, dropBonus: 0.15 }
};

var FormulaCore = {
  getConditionSpec(cond) {
    return CONDITION_SPECS[cond] || CONDITION_SPECS.normal;
  },

  requiredXpForLevel(level) {
    const lv = Math.max(1, Number(level || 1));
    return Math.round(35 + lv * 12 + Math.pow(lv, 1.35) * 3);
  },

  getWeakestStatKey(stats) {
    const s = stats || {};
    let minKey = "health";
    let minVal = Infinity;
    STAT_KEYS.forEach((k) => {
      const v = Number(s[k] || 0);
      if (v < minVal) {
        minVal = v;
        minKey = k;
      }
    });
    return minKey;
  },

  getAppearanceStage(statVal) {
    const v = Number(statVal || 0);
    if (v >= 8.0) return 4;
    if (v >= 5.5) return 3;
    if (v >= 3.5) return 2;
    return 1;
  },

  getAuraGrade(stats) {
    const s = stats || {};
    const avg = STAT_KEYS.reduce((acc, k) => acc + Number(s[k] || 0), 0) / STAT_KEYS.length;
    if (avg >= 7.5) return "빛나는 황금 오라";
    if (avg >= 5.0) return "맑은 에메랄드 오라";
    if (avg >= 3.0) return "잔잔한 새벽 오라";
    return "미약한 여명 오라";
  },

  computeStatGain(currentVal, baseGain) {
    const cur = Number(currentVal || 0);
    const factor = Math.max(0.35, 1 - cur / 14);
    return Number((Number(baseGain || 0.25) * factor).toFixed(2));
  },

  computeQuestXp(quest, stats, condition, isElite) {
    const condSpec = this.getConditionSpec(condition);
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest && quest.stat === weakKey;
    const base = Number((quest && quest.baseXp) || 10) * (isElite ? 1.6 : 1.0);
    const statBonus = 1 + Number((stats && stats[quest.stat]) || 0) * 0.04;
    const weakBonus = isWeak ? 1.15 : 1.0;
    return {
      xp: Math.max(1, Math.round(base * condSpec.xpMult * statBonus * weakBonus)),
      isWeak
    };
  },

  computeBossDamage(quest, stats, isElite) {
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest && quest.stat === weakKey;
    const baseDmg = Number((quest && quest.bossDmg) || 12) * (isElite ? 1.5 : 1.0);
    const statVal = Number((stats && stats[quest.stat]) || 2);
    const statMult = 1 + statVal * 0.08;
    const weakMult = isWeak ? 1.5 : 1.0;
    return {
      dmg: Math.max(5, Math.round(baseDmg * statMult * weakMult)),
      isWeak
    };
  }
};

if (typeof window !== "undefined") {
  window.STAT_KEYS = STAT_KEYS;
  window.ALL_STAT_KEYS = ALL_STAT_KEYS;
  window.STAT_LABELS = STAT_LABELS;
  window.STAT_SUBSKILLS = STAT_SUBSKILLS;
  window.CONDITION_SPECS = CONDITION_SPECS;
  window.FormulaCore = FormulaCore;
}
