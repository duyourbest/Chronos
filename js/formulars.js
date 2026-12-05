const FormulaCore = {
  getConditionFactor(condition) {
    if (condition === "good") {
      return { atkMult: 0.9, luckBonus: 12, cropBonus: 0.35, petMult: 1.25 };
    }
    if (condition === "hard") {
      return { atkMult: 1.15, luckBonus: -8, cropBonus: 0.05, petMult: 0.85 };
    }
    return { atkMult: 1.0, luckBonus: 0, cropBonus: 0.15, petMult: 1.0 };
  },

  getBeautyAverage(beauty5) {
    const b = beauty5 || {};
    const vals = [
      Number(b.skin || 5),
      Number(b.hair || 5),
      Number(b.posture || 5),
      Number(b.style || 5),
      Number(b.care || 5)
    ];
    return vals.reduce((sum, v) => sum + v, 0) / vals.length;
  },

  computeMonsterAttack(mapObj, state) {
    const q = state.quests || { daily: 0, weekly: 0, monthly: 0 };
    const cond = this.getConditionFactor(state.condition);
    const questPurify = Math.max(0.45, 1 - q.weekly * 0.08 - q.monthly * 0.18);
    const weakStatFactor = state.weakStat === "stamina" ? 0.92 : 1.0;
    const raw = (mapObj.monster.baseAtk + (mapObj.id - 1) * 1.5) * questPurify * cond.atkMult * weakStatFactor;
    return Math.max(2, Math.round(raw));
  },

  computeFishingLuck(state) {
    const q = state.quests || { daily: 0, weekly: 0, monthly: 0 };
    const cond = this.getConditionFactor(state.condition);
    const b = state.beauty5 || {};
    const beautyLuck = Number(b.care || 5) * 0.8 + Number(b.style || 5) * 0.5;
    const questLuck = q.daily * 2 + q.weekly * 6 + q.monthly * 12;
    const weakBonus = state.weakStat === "focus" ? 5 : 0;
    return Math.max(0, Math.min(100, Math.round(15 + questLuck + cond.luckBonus + beautyLuck + weakBonus)));
  },

  computeCropGrowthStep(mapObj, state) {
    const q = state.quests || { daily: 0, weekly: 0, monthly: 0 };
    const cond = this.getConditionFactor(state.condition);
    const beautyAvg = this.getBeautyAverage(state.beauty5);
    const questBoost = q.daily * 0.15 + q.weekly * 0.35 + q.monthly * 0.6;
    const beautyBoost = beautyAvg * 0.08;
    const weakBonus = state.weakStat === "routine" ? 0.2 : 0;
    const baseStep = 1 / Math.max(1, mapObj.crop.baseDays);
    return Number((baseStep + questBoost + cond.cropBonus + beautyBoost + weakBonus).toFixed(2));
  },

  computePetEvolutionGain(state) {
    const q = state.quests || { daily: 0, weekly: 0, monthly: 0 };
    const cond = this.getConditionFactor(state.condition);
    const b = state.beauty5 || {};
    const resonance = (Number(b.hair || 5) + Number(b.style || 5) + Number(b.care || 5)) * 1.5;
    const questPoints = q.daily * 8 + q.weekly * 20 + q.monthly * 40;
    const weakBonus = state.weakStat === "bond" ? 10 : 0;
    return Math.max(5, Math.round((10 + questPoints + resonance + weakBonus) * cond.petMult));
  },

  summarize(mapObj, state) {
    return {
      atk: this.computeMonsterAttack(mapObj, state),
      luck: this.computeFishingLuck(state),
      cropStep: this.computeCropGrowthStep(mapObj, state),
      petGain: this.computePetEvolutionGain(state)
    };
  }
};
