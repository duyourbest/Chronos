const SKILL_CATALOG = [
  { id: "sk_momentum", name: "관성 돌파", desc: "목표 경험치 +6%/랭크", maxRank: 5 },
  { id: "sk_focus_strike", name: "집중 일격", desc: "군주 피해 +5/랭크", maxRank: 5 },
  { id: "sk_stamina_well", name: "활력 샘물", desc: "최대 기력 +1 (2랭크당)", maxRank: 4 },
  { id: "sk_harvest_hand", name: "풍요 손길", desc: "금화 획득 +1 (2랭크당)", maxRank: 4 }
];

const PERK_CATALOG = [
  { id: "mist_lantern", name: "안개 등불", desc: "첫 목표 경험치 보너스 +15%" },
  { id: "spare_spoon", name: "여분의 숟가락", desc: "보완 능력 경험치 보너스 +15%" },
  { id: "dew_plot", name: "이슬 밭이랑", desc: "물주기 작물 성장 +1일" },
  { id: "routine_master", name: "루틴 장인", desc: "능력 성장 효율 소폭 강화" },
  { id: "fail_data", name: "기록의 잔향", desc: "되돌리기 시 동반자 성장 일부 보존" },
  { id: "dawn_ledger", name: "새벽 장부", desc: "일일 금화 상한 +2" }
];

const RELIC_CATALOG = [
  { id: "broken_hand", name: "부러진 시곗바늘", passive: "군주 피해 +8%" },
  { id: "memory_hourglass", name: "기억의 모래시계", passive: "단계 상승 시 추가 +2금화" },
  { id: "sun_compass", name: "태양 나침반", passive: "일일 흔적 채집 상한 +2" },
  { id: "calm_bell", name: "고요한 종소리", passive: "다음 날 여운 경험치 +4" }
];

const REAL_COUPON_SHOP = [
  { id: "cpn_rest_day", name: "연속 기록 방어 휴식 쿠폰", cost: 8, note: "연속 출석 보호권 +1장" },
  { id: "cpn_tea_break", name: "따뜻한 차·간식 타임", cost: 5, note: "현실 속 15분 휴식 보상" },
  { id: "cpn_hobby_hour", name: "취미 몰입 1시간권", cost: 10, note: "부담 없는 자유 시간" }
];

const BuildCore = {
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

  computeBuildModifiers(buildState, monthNum) {
    const b = buildState || {};
    const ranks = b.skillRanks || {};
    const momentumRank = Number(ranks.sk_momentum || 0);
    const focusRank = Number(ranks.sk_focus_strike || 0);
    const staminaRank = Number(ranks.sk_stamina_well || 0);
    const harvestRank = Number(ranks.sk_harvest_hand || 0);

    const slotLimit = Number(monthNum || 1) >= 6 ? 4 : 3;
    const equipped = Array.isArray(b.equippedPerks) ? b.equippedPerks : [];
    const activePerks = equipped.slice(0, slotLimit);
    const ownedRelics = Array.isArray(b.ownedRelics) ? b.ownedRelics : [];

    const hasBrokenHand = ownedRelics.includes("broken_hand");
    const hasSunCompass = ownedRelics.includes("sun_compass");
    const hasCalmBell = ownedRelics.includes("calm_bell");

    return {
      slotLimit,
      activePerks,
      xpMult: 1.0 + momentumRank * 0.06,
      bossMult: (1.0 + focusRank * 0.05) * (hasBrokenHand ? 1.08 : 1.0),
      maxEnergyBonus: Math.floor(staminaRank / 2),
      coinGainBonus: Math.floor(harvestRank / 2),
      coinCapBonus: activePerks.includes("dawn_ledger") ? 2 : 0,
      nodeCapBonus: hasSunCompass ? 2 : 0,
      firstQuestBonus: activePerks.includes("mist_lantern") ? 0.15 : 0,
      weakBonusAdd: activePerks.includes("spare_spoon") ? 0.15 : 0,
      farmGrowthBonus: activePerks.includes("dew_plot") ? 1 : 0,
      harvestCoinBonus: 0,
      dropChanceBonus: 0,
      petExpBonus: 0,
      restBonusAdd: hasCalmBell ? 4 : 0
    };
  }
};
