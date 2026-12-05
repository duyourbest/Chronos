const STAT_KEYS = ["health", "beauty", "intellect", "career", "wealth", "mental"];
const ALL_STAT_KEYS = [...STAT_KEYS, "custom"];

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
  beauty: "체형·피부·헤어·스타일/위생",
  intellect: "독서·영어·글쓰기",
  career: "전문성·성과·이력·이직",
  wealth: "수입·지출·투자",
  mental: "집중·감정·습관",
  custom: "개인 정의 루틴 슬롯"
};

const FormulaCore = {
  getConditionSpec(condition) {
    if (condition === "good") {
      return { label: "좋음", maxEnergy: 5, minQuestsForDay: 3, xpMult: 1.15, dropBonus: 0.2 };
    }
    if (condition === "hard") {
      return { label: "힘듦", maxEnergy: 2, minQuestsForDay: 1, xpMult: 1.0, dropBonus: 0.05 };
    }
    return { label: "보통", maxEnergy: 4, minQuestsForDay: 2, xpMult: 1.0, dropBonus: 0.1 };
  },

  requiredXpForLevel(lv) {
    const level = Math.max(1, Number(lv || 1));
    return 40 + 2 * level * level;
  },

  getWeakestStatKey(stats) {
    let minKey = STAT_KEYS[0];
    let minVal = Infinity;
    for (const key of STAT_KEYS) {
      const val = Number(stats[key] ?? 0);
      if (val < minVal) {
        minVal = val;
        minKey = key;
      }
    }
    return minKey;
  },

  computeStatGain(currentScore, baseGain = 0.25) {
    const clamped = Math.max(0, Math.min(10, Number(currentScore || 0)));
    return Number(Math.max(0.02, baseGain * (1 - clamped / 12)).toFixed(2));
  },

  computeQuestXp(quest, stats, condition, isElite = false) {
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest.stat === weakKey;
    const cond = this.getConditionSpec(condition);
    const baseXp = quest.baseXp || 10;
    const diffMult = quest.difficulty === "hard" ? 1.5 : quest.difficulty === "easy" ? 0.9 : 1.15;
    const weakMult = isWeak ? 1.2 : 1.0;
    const eliteMult = isElite ? 2.0 : 1.0;
    return {
      xp: Math.max(1, Math.round(baseXp * diffMult * weakMult * eliteMult * cond.xpMult)),
      isWeak
    };
  },

  computeBossDamage(quest, stats, isElite = false) {
    const weakKey = this.getWeakestStatKey(stats);
    const isWeak = quest.stat === weakKey;
    const baseDmg = quest.bossDmg || 12;
    const weakMult = isWeak ? 1.5 : 1.0;
    const eliteMult = isElite ? 1.5 : 1.0;
    return {
      dmg: Math.max(5, Math.round(baseDmg * weakMult * eliteMult)),
      isWeak
    };
  },

  getAppearanceStage(statScore) {
    const s = Number(statScore || 0);
    if (s >= 9) return 4;
    if (s >= 7) return 3;
    if (s >= 5) return 2;
    if (s >= 3) return 1;
    return 0;
  },

  getAuraGrade(stats) {
    const total = STAT_KEYS.reduce((acc, k) => acc + Number(stats[k] || 0), 0);
    if (total >= 45) return "전설";
    if (total >= 32) return "금";
    if (total >= 20) return "은";
    return "동";
  }
};
