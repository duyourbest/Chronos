const SKILL_CATALOG = [
  { id: "focus_aura", name: "집중의 오라", desc: "첫 퀘스트 XP +30%", xpFirstBonus: 0.3 },
  { id: "heal_chant", name: "회복 주문", desc: "힘듦 날 휴식 보너스 +2 XP", restBonusAdd: 2 },
  { id: "purify_touch", name: "정화의 손길", desc: "주간 보스 피해 +15%", bossMultBonus: 0.15 },
  { id: "vigor_step", name: "활력의 걸음", desc: "퀘스트 완료 시 펫 EXP +3", petExpBonus: 3 },
  { id: "iron_will", name: "강철 의지", desc: "최대 에너지 +1 (상한 보호)", maxEnergyBonus: 1 },
  { id: "insight_tome", name: "통찰의 서", desc: "전 스탯 퀘스트 XP +10%", xpAllBonus: 0.1 },
  { id: "clock_wind", name: "시계 태엽 감기", desc: "완료 취소 횟수 유지 및 코인 상한 +2", coinCapBonus: 2 },
  { id: "golden_touch", name: "황금 손길", desc: "퀘스트 코인 +1 (상한 내)", coinGainBonus: 1 },
  { id: "calm_breath", name: "고요한 호흡", desc: "약점 스탯 보너스 추가 +10%", weakBonusAdd: 0.1 }
];

const PERK_CATALOG = [
  { id: "mist_lantern", name: "안개 속 등불", desc: "자원 노드 출현 확률 +15%" },
  { id: "spare_spoon", name: "여유 한 스푼", desc: "다음 날 잔여 에너지 XP +2" },
  { id: "fail_data", name: "실패는 데이터", desc: "완료 취소 시에도 펫 EXP 2 유지" },
  { id: "dew_plot", name: "이슬 맺힌 밭", desc: "물주기 시 작물 성장 +1 추가" },
  { id: "light_step", name: "가벼운 발걸음", desc: "필드 이동 로그 간결화 및 활력" },
  { id: "cat_eye", name: "고양이의 눈", desc: "드롭 획득 확률 +15%" },
  { id: "routine_master", name: "루틴 마스터", desc: "5개 스탯 균형 성장 상승량 +15%" }
];

const RELIC_CATALOG = [
  { id: "broken_hand", name: "부서진 시계 바늘", passive: "보스 피해 +5%" },
  { id: "moss_lantern", name: "발광 이끼 랜턴", passive: "일일 노드 채집 상한 +2" },
  { id: "season_seedbox", name: "사계절의 씨앗함", passive: "밭 수확 시 코인 +2" },
  { id: "cat_crown_shard", name: "고양이 왕관 조각", passive: "펫 교감 EXP +3" },
  { id: "memory_hourglass", name: "기억의 모래시계", passive: "레벨업 코인 +2" },
  { id: "firefly_compass", name: "반딧불이 나침반", passive: "약점 퀘스트 XP +5%" },
  { id: "milestone_relic", name: "마일스톤 영구 성물", passive: "전체 XP +5%" }
];

const REAL_COUPON_SHOP = [
  { id: "cpn_cafe", name: "좋아하는 카페 음료 쿠폰", cost: 8, note: "현실 카페 보상" },
  { id: "cpn_snack", name: "간식·디저트 자유 이용권", cost: 6, note: "현실 소확행" },
  { id: "cpn_book_shop", name: "책·문구 구경 자유 시간", cost: 12, note: "현실 취미 시간" },
  { id: "cpn_rest_day", name: "길드 휴식 쿠폰 +1 충전", cost: 10, note: "연속 기록 보호용" }
];

const BuildCore = {
  getPerkSlotLimit(monthNum = 1) {
    const m = Number(monthNum || 1);
    if (m >= 8) return 5;
    if (m >= 4) return 4;
    return 3;
  },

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

  computeBuildModifiers(buildState, monthNum = 1) {
    const b = buildState || {};
    const skillRanks = b.skillRanks || {};
    const equippedPerks = Array.isArray(b.equippedPerks) ? b.equippedPerks : [];
    const ownedRelics = Array.isArray(b.ownedRelics) ? b.ownedRelics : [];
    const slotLimit = this.getPerkSlotLimit(monthNum);
    const activePerks = equippedPerks.slice(0, slotLimit);

    let xpMult = 1.0;
    let firstQuestBonus = 0;
    let weakBonusAdd = 0;
    let bossMult = 1.0;
    let coinGainBonus = 0;
    let coinCapBonus = 0;
    let nodeCapBonus = 0;
    let maxEnergyBonus = 0;
    let petExpBonus = 0;
    let restBonusAdd = 0;
    let farmGrowthBonus = 0;
    let harvestCoinBonus = 0;
    let dropChanceBonus = 0;

    for (const sk of SKILL_CATALOG) {
      const rank = Number(skillRanks[sk.id] || 0);
      if (rank <= 0) continue;
      if (sk.xpFirstBonus) firstQuestBonus += sk.xpFirstBonus * rank;
      if (sk.restBonusAdd) restBonusAdd += sk.restBonusAdd * rank;
      if (sk.bossMultBonus) bossMult += sk.bossMultBonus * rank;
      if (sk.petExpBonus) petExpBonus += sk.petExpBonus * rank;
      if (sk.maxEnergyBonus) maxEnergyBonus += sk.maxEnergyBonus * rank;
      if (sk.xpAllBonus) xpMult += sk.xpAllBonus * rank;
      if (sk.coinCapBonus) coinCapBonus += sk.coinCapBonus * rank;
      if (sk.coinGainBonus) coinGainBonus += sk.coinGainBonus * rank;
      if (sk.weakBonusAdd) weakBonusAdd += sk.weakBonusAdd * rank;
    }

    for (const pkId of activePerks) {
      if (pkId === "mist_lantern") dropChanceBonus += 0.08;
      if (pkId === "spare_spoon") restBonusAdd += 2;
      if (pkId === "dew_plot") farmGrowthBonus += 1;
      if (pkId === "cat_eye") dropChanceBonus += 0.15;
    }

    for (const rlId of ownedRelics) {
      if (rlId === "broken_hand") bossMult += 0.05;
      if (rlId === "moss_lantern") nodeCapBonus += 2;
      if (rlId === "season_seedbox") harvestCoinBonus += 2;
      if (rlId === "cat_crown_shard") petExpBonus += 3;
      if (rlId === "memory_hourglass") coinCapBonus += 2;
      if (rlId === "firefly_compass") weakBonusAdd += 0.05;
      if (rlId === "milestone_relic") xpMult += 0.05;
    }

    return {
      slotLimit,
      activePerks,
      xpMult,
      firstQuestBonus,
      weakBonusAdd,
      bossMult,
      coinGainBonus,
      coinCapBonus,
      nodeCapBonus,
      maxEnergyBonus,
      petExpBonus,
      restBonusAdd,
      farmGrowthBonus,
      harvestCoinBonus,
      dropChanceBonus
    };
  }
};
