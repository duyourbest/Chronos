const STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental"];
const ALL_STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental", "custom"];

const STAT_LABELS = {
  health: "체력",
  beauty: "매력",
  intellect: "지혜",
  career: "커리어",
  wealth: "재물",
  mental: "멘탈",
  custom: "자유"
};

const CONDITION_SPECS = {
  good: {
    key: "good",
    label: "맑은 기운",
    maxEnergy: 5,
    xpMult: 1.2,
    dropBonus: 0.15,
    minQuestsForDay: 2
  },
  normal: {
    key: "normal",
    label: "평온한 기운",
    maxEnergy: 4,
    xpMult: 1.0,
    dropBonus: 0.0,
    minQuestsForDay: 1
  },
  hard: {
    key: "hard",
    label: "무거운 기운",
    maxEnergy: 3,
    xpMult: 1.15,
    dropBonus: 0.1,
    minQuestsForDay: 1
  }
};

var FormulaCore = window.FormulaCore || {
  getConditionSpec(cond) {
    return CONDITION_SPECS[cond] || CONDITION_SPECS.normal;
  },

  requiredXpForLevel(level) {
    return 35 + Math.max(1, level) * 15;
  },

  getWeakestStatKey(stats) {
    let minKey = STAT_KEYS[0];
    let minVal = Number((stats && stats[minKey]) || 0);
    STAT_KEYS.forEach((k) => {
      const v = Number((stats && stats[k]) || 0);
      if (v < minVal) {
        minVal = v;
        minKey = k;
      }
    });
    return minKey;
  },

  getAppearanceStage(val) {
    const v = Number(val || 0);
    if (v >= 8.0) return 4;
    if (v >= 5.5) return 3;
    if (v >= 3.2) return 2;
    return 1;
  },

  getAuraGrade(stats) {
    const sum = STAT_KEYS.reduce((acc, k) => acc + Number((stats && stats[k]) || 0), 0);
    const avg = sum / STAT_KEYS.length;
    if (avg >= 7.5) return "빛나는 여명";
    if (avg >= 5.0) return "깊어지는 기운";
    if (avg >= 3.0) return "맑은 숨결";
    return "잔잔한 불씨";
  },

  computeStatGain(currentVal, baseGain = 0.25) {
    const v = Number(currentVal || 0);
    const factor = v >= 8 ? 0.5 : v >= 5 ? 0.75 : 1.0;
    return Number((baseGain * factor).toFixed(2));
  },

  computeQuestXp(quest, stats, condition, isElite = false) {
    const spec = this.getConditionSpec(condition);
    const statKey = quest && quest.stat ? quest.stat : "career";
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = statKey === weakKey;
    const base = Number((quest && quest.baseXp) || 10) * (isElite ? 1.8 : 1.0);
    const weakMult = isWeak ? 1.25 : 1.0;
    const xp = Math.max(1, Math.round(base * spec.xpMult * weakMult));
    return { xp, isWeak };
  },

  computeBossDamage(quest, stats, isElite = false) {
    const statKey = quest && quest.stat ? quest.stat : "career";
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = statKey === weakKey;
    const statVal = Number((stats && stats[statKey]) || 2);
    const base = Number((quest && quest.bossDmg) || 12) + Math.floor(statVal * 1.5);
    const mult = (isElite ? 1.65 : 1.0) * (isWeak ? 1.25 : 1.0);
    return {
      dmg: Math.max(5, Math.round(base * mult)),
      isWeak
    };
  }
};

window.FormulaCore = FormulaCore;
