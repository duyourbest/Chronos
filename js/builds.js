var SKILL_CATALOG = [
  { id: "sk_dawn_focus", name: "새벽 집중", desc: "퀘스트 XP +6%/Lv" },
  { id: "sk_iron_stride", name: "강철 보폭", desc: "보스 피해 +5/Lv" },
  { id: "sk_vital_well", name: "활력 샘물", desc: "최대 에너지 +1/Lv" },
  { id: "sk_coin_ledger", name: "황금 장부", desc: "일일 코인 상한 +2/Lv" }
];

var PERK_CATALOG = [
  { id: "mist_lantern", name: "안개 등불", desc: "첫 퀘스트 XP +15%" },
  { id: "spare_spoon", name: "여분 숟가락", desc: "퀘스트 코인 +1" },
  { id: "dew_plot", name: "이슬 밭이랑", desc: "작물 성장 +1일" },
  { id: "fail_data", name: "기록의 잔향", desc: "완료 취소 시 펫 EXP 보존" },
  { id: "routine_master", name: "루틴 장인", desc: "균형 성장 효율 상승" }
];

var RELIC_CATALOG = [
  { id: "broken_hand", name: "부러진 시곗바늘", passive: "XP +5%" },
  { id: "memory_hourglass", name: "기억의 모래시계", passive: "레벨업 코인 +2" },
  { id: "sun_compass", name: "태양 나침반", passive: "보스 피해 +10%" },
  { id: "star_watering_can", name: "별빛 물뿌리개", passive: "수확 코인 +2" }
];

var REAL_COUPON_SHOP = [
  { id: "cpn_rest_day", name: "여유 휴식 쿠폰", cost: 8, note: "연속 기록 보호 +1" },
  { id: "cpn_sweet_treat", name: "달콤 간식 쿠폰", cost: 6, note: "나에게 주는 작은 보상" },
  { id: "cpn_movie_night", name: "영화·산책 쿠폰", cost: 10, note: "주말 자유 시간 보상" }
];

var BuildCore = {
  getSkill(id) {
    return SKILL_CATALOG.find((s) => s.id === id) || SKILL_CATALOG[0];
  },

  getPerk(id) {
    return PERK_CATALOG.find((p) => p.id === id) || PERK_CATALOG[0];
  },

  getRelic(id) {
    return RELIC_CATALOG.find((r) => r.id === id) || RELIC_CATALOG[0];
  },

  getCoupon(id) {
    return REAL_COUPON_SHOP.find((c) => c.id === id) || REAL_COUPON_SHOP[0];
  },

  computeBuildModifiers(buildState) {
    const b = buildState || {};
    const ranks = b.skillRanks || {};
    const equipped = Array.isArray(b.equippedPerks) ? b.equippedPerks : [];
    const relics = Array.isArray(b.ownedRelics) ? b.ownedRelics : [];

    const focusLv = Number(ranks.sk_dawn_focus || 0);
    const strideLv = Number(ranks.sk_iron_stride || 0);
    const vitalLv = Number(ranks.sk_vital_well || 0);
    const ledgerLv = Number(ranks.sk_coin_ledger || 0);

    const hasMist = equipped.includes("mist_lantern");
    const hasSpoon = equipped.includes("spare_spoon");
    const hasDew = equipped.includes("dew_plot");

    const hasBrokenHand = relics.includes("broken_hand");
    const hasSunCompass = relics.includes("sun_compass");
    const hasStarCan = relics.includes("star_watering_can");

    return {
      xpMult: 1 + focusLv * 0.06 + (hasBrokenHand ? 0.05 : 0),
      firstQuestBonus: hasMist ? 0.15 : 0,
      weakBonusAdd: 0,
      coinGainBonus: hasSpoon ? 1 : 0,
      coinCapBonus: ledgerLv * 2,
      nodeCapBonus: 0,
      dropChanceBonus: 0,
      bossMult: (1 + (hasSunCompass ? 0.1 : 0)) + strideLv * 0.04,
      petExpBonus: 0,
      farmGrowthBonus: hasDew ? 1 : 0,
      harvestCoinBonus: hasStarCan ? 2 : 0,
      maxEnergyBonus: vitalLv,
      restBonusAdd: 0,
      slotLimit: 3,
      activePerks: equipped.slice(0, 3)
    };
  }
};

if (typeof window !== "undefined") {
  window.SKILL_CATALOG = SKILL_CATALOG;
  window.PERK_CATALOG = PERK_CATALOG;
  window.RELIC_CATALOG = RELIC_CATALOG;
  window.REAL_COUPON_SHOP = REAL_COUPON_SHOP;
  window.BuildCore = BuildCore;
}
