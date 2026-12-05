const GAME_SAVE_KEY = "chronos_life_rpg_v2_save";
const JOURNAL_SAVE_KEY = "chronos_life_rpg_v2_journal";
const DAILY_COIN_CAP_BASE = 12;
const DAILY_DROP_CAP = 5;
const DAILY_NODE_CAP_BASE = 6;
const SUMMON_SAND_COST = 3;
const MAX_LIVESTOCK = 3;

const STORY_ARCS = [
  { month: 1, title: "1장. 깨어난 시계탑과 첫 발걸음", premise: "무기력한 안개가 내려앉은 크로노스 계곡에서 작은 습관 하나를 되살려 멈춘 바람개비를 돌린다." },
  { month: 2, title: "2장. 해빙의 밭과 약속의 씨앗", premise: "겨울 끝 흙을 일구며 하루의 리듬을 다진다. 꾸준함이 곧 생존의 식량이 된다." },
  { month: 3, title: "3장. 새싹의 길과 선택의 갈림길", premise: "몰입할 것인가, 여유를 지킬 것인가. 자신의 페이스를 스스로 결정하는 법을 배운다." },
  { month: 4, title: "4장. 벚꽃 공방과 손끝의 기술", premise: "거친 재료를 다듬어 나만의 도구를 만든다. 어제의 실패가 오늘의 설계도가 된다." },
  { month: 5, title: "5장. 신록의 시련과 약점 정면돌파", premise: "가장 피하고 싶던 영역을 마주한다. 약점을 피하지 않을 때 스탯의 균형이 열린다." },
  { month: 6, title: "6장. 한낮의 태양과 집중의 방패", premise: "산만함의 유혹이 거세지는 시기. 에너지 배분과 휴식 타이밍이 승부를 가른다." },
  { month: 7, title: "7장. 여름 호수의 고요와 성찰", premise: "달리던 걸음을 잠시 멈추고 지나온 주간 기록을 살핀다. 속도가 아니라 방향이 중요하다." },
  { month: 8, title: "8장. 황금빛 들판과 수확의 증명", premise: "심어 둔 루틴들이 열매로 돌아온다. 작은 성취를 쌓아 주간 보스의 방패를 부순다." },
  { month: 9, title: "9장. 가을 바람과 흔들리지 않는 중심", premise: "컨디션이 흔들려도 무너지지 않는 최소 기준을 세운다. 힘들수록 기준을 낮춰 이어간다." },
  { month: 10, title: "10장. 단풍 숲의 협약과 동반의 힘", premise: "동반수와 코치의 조언을 빌려 한계를 넘는다. 혼자 버티는 대신 시스템을 믿는다." },
  { month: 11, title: "11장. 서리 내린 성벽과 인내의 기록", premise: "결과가 당장 보이지 않는 구간. 누적된 일지와 스냅샷이 흔들리는 마음을 붙잡는다." },
  { month: 12, title: "12장. 겨울 별빛과 나만의 연대기 완성", premise: "한 해의 루틴과 선택이 모여 나만의 계곡을 완성한다. 다음 해도 멈추지 않고 이어간다." }
];

const LIVESTOCK_TYPES = [
  { id: "chicken", name: "닭", product: "달걀" },
  { id: "sheep", name: "양", product: "양털" },
  { id: "cow", name: "젖소", product: "우유" }
];

const WORKSTATION_TYPES = [
  { id: "kitchen", name: "요리대", effectLabel: "요리 버프(XP +8%, 코인상한 +1)" },
  { id: "forge", name: "대장간", effectLabel: "보스 피해 +4/단계" },
  { id: "alchemy", name: "연금솥", effectLabel: "드롭/별빛 효율 강화" },
  { id: "tailor", name: "재봉틀", effectLabel: "펫 교감 EXP +2/단계" },
  { id: "study", name: "서재 책상", effectLabel: "퀘스트 XP +5%/단계" }
];

const NODE_BY_STAT = {
  health: { type: "광맥", item: "광석" },
  beauty: { type: "꽃밭", item: "허브·꽃" },
  intellect: { type: "지식 나무", item: "열매·책 조각" },
  career: { type: "숲", item: "목재" },
  wealth: { type: "금맥", item: "금 조각" },
  mental: { type: "호수", item: "물고기·물" },
  custom: { type: "공방 노드", item: "루틴 정수" }
};

function createDefaultQuests() {
  return [
    { id: "q_health", title: "근력·심폐·식단·수면 루틴", stat: "health", difficulty: "normal", baseXp: 10, coinReward: 1, bossDmg: 12, done: false },
    { id: "q_beauty", title: "피부·헤어·자세·스타일 정돈", stat: "beauty", difficulty: "easy", baseXp: 10, coinReward: 1, bossDmg: 10, done: false },
    { id: "q_intellect", title: "독서·영어·글쓰기 25분", stat: "intellect", difficulty: "normal", baseXp: 10, coinReward: 1, bossDmg: 13, done: false },
    { id: "q_career", title: "핵심 커리어·성과 과제 1블록", stat: "career", difficulty: "hard", baseXp: 12, coinReward: 2, bossDmg: 16, done: false },
    { id: "q_wealth", title: "지출 점검·저축·재무 루틴", stat: "wealth", difficulty: "easy", baseXp: 10, coinReward: 1, bossDmg: 11, done: false },
    { id: "q_mental", title: "집중·감정·수면 습관 관리", stat: "mental", difficulty: "easy", baseXp: 10, coinReward: 1, bossDmg: 11, done: false }
  ];
}

function createInitialFarmPlots() {
  return Array.from({ length: 6 }, (_, idx) => ({
    id: idx + 1,
    cropName: null,
    daysGrown: 0,
    daysReq: 3,
    wateredToday: false
  }));
}

function createInitialState() {
  const condSpec = FormulaCore.getConditionSpec("normal");
  return {
    version: "2.1",
    dayCount: 1,
    monthNum: 1,
    chapterProgress: 0,
    oneThing: "오늘 핵심 루틴 1개 끝내기",
    streakDays: 0,
    restCoupons: 1,
    mapId: 1,
    x: 4,
    y: 4,
    level: 1,
    xp: 0,
    skillPoints: 2,
    coins: 10,
    starlightSand: 3,
    waterCans: 1,
    condition: "normal",
    energy: condSpec.maxEnergy,
    maxEnergy: condSpec.maxEnergy,
    dailyDoneCount: 0,
    dailyCoinsEarned: 0,
    dailyDropsEarned: 0,
    dailyNodesHarvested: 0,
    stats: {
      health: 2.0,
      beauty: 2.0,
      intellect: 2.0,
      career: 2.0,
      wealth: 2.0,
      mental: 2.0,
      custom: 2.0
    },
    build: {
      selectedSkillId: SKILL_CATALOG[0].id,
      skillRanks: {},
      equippedPerks: ["mist_lantern", "spare_spoon", "dew_plot"],
      perkCursor: 0,
      ownedRelics: ["broken_hand"],
      relicCursor: 0,
      selectedCouponId: REAL_COUPON_SHOP[0].id,
      redeemedCoupons: []
    },
    world: {
      coachId: "serena",
      chosenBranches: {},
      weeklySnapshots: []
    },
    homestead: {
      livestock: [{ typeId: "chicken", name: "닭", product: "달걀", caredToday: false }],
      stationCursor: 0,
      stationLevels: {
        kitchen: 1,
        forge: 1,
        alchemy: 1,
        tailor: 1,
        study: 1
      },
      dishBuffActive: false
    },
    quests: createDefaultQuests(),
    selectedQuestId: "q_health",
    completionHistory: [],
    farmPlots: createInitialFarmPlots(),
    resourceNodes: [],
    resources: {},
    boss: {
      name: "주간 게으름·산만 군주",
      hp: 100,
      maxHp: 100,
      phase: 1
    },
    pet: {
      breedId: "ragdoll_blue_bicolor",
      ownedIds: ["ragdoll_blue_bicolor"],
      pityCount: 0,
      soulShards: 0,
      snacks: 2,
      freeZeroCostUsedToday: false,
      stage: 1,
      sizePx: "32x32",
      exp: 0,
      affection: 50,
      hunger: 70,
      quadruped: true,
      vibe: "cute"
    },
    drops: {},
    codex: [],
    hitFlashTimer: 0,
    log: "크로노스 계곡 스토리 & 인생 코치 모드 준비 완료"
  };
}

var GameEngine = window.GameEngine || {
  state: createInitialState(),
  journals: {},

  init() {
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.loadAll) {
      AssetRegistry.loadAll();
    }
    this.loadJournals();
    this.loadFromStorage();
    this.syncMaxEnergyWithBuild();
    return this.state;
  },

  getStoryArc(monthNum) {
    const m = Math.max(1, Math.min(12, Number(monthNum || this.state.monthNum || 1)));
    return STORY_ARCS[m - 1] || STORY_ARCS[0];
  },

  setOneThing(text) {
    const clean = String(text || "").trim();
    if (!clean) {
      this.setLog("오늘의 원씽(핵심 1가지)을 입력하세요.");
      return;
    }
    this.state.oneThing = clean;
    this.setLog("오늘의 원씽 고정: [" + clean + "]");
  },

  advanceStoryChapter() {
    const s = this.state;
    if ((s.chapterProgress || 0) < 100 && s.boss.hp > 0) {
      s.chapterProgress = Math.min(100, (s.chapterProgress || 0) + 25);
      this.setLog("스토리 진척도 " + s.chapterProgress + "% · 퀘스트 처치나 보스 격파로 100% 달성 시 다음 장으로 넘어갑니다.");
      return;
    }
    const nextMonth = s.monthNum >= 12 ? 1 : s.monthNum + 1;
    s.monthNum = nextMonth;
    s.mapId = nextMonth;
    s.chapterProgress = 0;
    s.boss.hp = s.boss.maxHp;
    s.boss.phase = 1;
    const arc = this.getStoryArc(nextMonth);
    this.setLog("새 스토리 돌입 — " + arc.title);
  },

  getQuestPreview(quest, isElite = false) {
    const s = this.state;
    const targetQ = quest || this.getSelectedQuest();
    if (!targetQ) return { xp: 10, coin: 1, dmg: 12, isWeak: false };
    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    const petBreed = PetCore.getBreed(s.pet.breedId);
    const branch = s.world.chosenBranches[s.monthNum];
    const isFirstToday = s.dailyDoneCount === 0;
    const branchXpMult = branch === "B" && (s.monthNum === 1 || s.monthNum === 8) ? 0.1 : 0;
    const baseXpInfo = FormulaCore.computeQuestXp(targetQ, s.stats, s.condition, isElite);
    const extraMult =
      mod.xpMult +
      petBreed.xpBonus +
      hMod.xpMultBonus +
      branchXpMult +
      (isFirstToday ? mod.firstQuestBonus : 0) +
      (baseXpInfo.isWeak ? mod.weakBonusAdd : 0);
    const estXp = Math.max(1, Math.round(baseXpInfo.xp * extraMult));

    const coinCap = this.getDailyCoinCap();
    const rawCoin = (targetQ.coinReward || 1) * (isElite ? 2 : 1) + mod.coinGainBonus + petBreed.coinBonus;
    const estCoin = Math.max(0, Math.min(rawCoin, coinCap - s.dailyCoinsEarned));

    const branchBossMult =
      (branch === "B" && s.monthNum === 2) || (branch === "A" && s.monthNum === 4) ? 1.1 : 1.0;
    const bossInfo = FormulaCore.computeBossDamage(targetQ, s.stats, isElite);
    const estDmg = Math.max(
      5,
      Math.round((bossInfo.dmg + petBreed.bossDmgBonus + hMod.bossDmgBonus) * mod.bossMult * branchBossMult)
    );

    return {
      xp: estXp,
      coin: estCoin,
      dmg: estDmg,
      isWeak: Boolean(baseXpInfo.isWeak || bossInfo.isWeak)
    };
  },

  getHomesteadMod() {
    const h = this.state.homestead || {
      livestock: [],
      stationCursor: 0,
      stationLevels: { kitchen: 1, forge: 1, alchemy: 1, tailor: 1, study: 1 },
      dishBuffActive: false
    };
    const lv = h.stationLevels || {};
    const kitchenLv = Number(lv.kitchen || 1);
    const forgeLv = Number(lv.forge || 1);
    const alchemyLv = Number(lv.alchemy || 1);
    const tailorLv = Number(lv.tailor || 1);
    const studyLv = Number(lv.study || 1);
    const dishMult = h.dishBuffActive ? 0.08 : 0;

    return {
      xpMultBonus: (studyLv - 1) * 0.05 + (h.dishBuffActive ? kitchenLv * 0.03 + dishMult : 0),
      bossDmgBonus: (forgeLv - 1) * 4,
      coinCapBonus: h.dishBuffActive ? 1 + (kitchenLv - 1) : 0,
      dropChanceBonus: (alchemyLv - 1) * 0.05,
      petExpBonus: (tailorLv - 1) * 2
    };
  },

  getBuildMod() {
    return BuildCore.computeBuildModifiers(this.state.build, this.state.monthNum);
  },

  getDailyCoinCap() {
    const branchBonus = this.state.world.chosenBranches[this.state.monthNum] === "A" && this.state.monthNum >= 7 ? 2 : 0;
    return DAILY_COIN_CAP_BASE + this.getBuildMod().coinCapBonus + branchBonus + this.getHomesteadMod().coinCapBonus;
  },

  getDailyNodeCap() {
    return DAILY_NODE_CAP_BASE + this.getBuildMod().nodeCapBonus;
  },

  syncMaxEnergyWithBuild() {
    const s = this.state;
    const spec = FormulaCore.getConditionSpec(s.condition);
    const mod = this.getBuildMod();
    s.maxEnergy = spec.maxEnergy + mod.maxEnergyBonus;
    if (s.energy > s.maxEnergy) s.energy = s.maxEnergy;
  },

  getCurrentMap() {
    return getMapById(this.state.mapId);
  },

  getSelectedQuest() {
    const s = this.state;
    return s.quests.find((q) => q.id === s.selectedQuestId) || s.quests[0];
  },

  selectQuest(questId) {
    if (this.state.quests.some((q) => q.id === questId)) {
      this.state.selectedQuestId = questId;
      this.setLog("출정 퀘스트 선택 완료");
    }
  },

  addQuest(title, stat) {
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) {
      this.setLog("퀘스트 이름을 입력하세요.");
      return;
    }
    const validStat = ALL_STAT_KEYS.includes(stat) ? stat : "career";
    const newQ = {
      id: "q_custom_" + Date.now(),
      title: cleanTitle,
      stat: validStat,
      difficulty: "normal",
      baseXp: 10,
      coinReward: 1,
      bossDmg: 12,
      done: false
    };
    this.state.quests.push(newQ);
    this.state.selectedQuestId = newQ.id;
    this.setLog("퀘스트 추가: [" + STAT_LABELS[validStat] + "] " + cleanTitle);
  },

  setCondition(cond) {
    const spec = FormulaCore.getConditionSpec(cond);
    const s = this.state;
    s.condition = cond;
    this.syncMaxEnergyWithBuild();
    if (s.dayCount === 1 && s.dailyDoneCount === 0) {
      s.energy = s.maxEnergy;
    }
    this.setLog("컨디션 [" + spec.label + "] · 최대 에너지 " + s.maxEnergy);
  },

  applyXpGain(amount) {
    const s = this.state;
    s.xp += Math.max(0, amount);
    let req = FormulaCore.requiredXpForLevel(s.level);
    while (s.xp >= req) {
      s.xp -= req;
      s.level += 1;
      s.skillPoints += 1;
      const lvlCoins = 5 + (s.build.ownedRelics.includes("memory_hourglass") ? 2 : 0);
      s.coins += lvlCoins;
      req = FormulaCore.requiredXpForLevel(s.level);
    }
  },

  updateBossPhase() {
    const b = this.state.boss;
    const ratio = b.hp / b.maxHp;
    if (ratio <= 0.3) b.phase = 3;
    else if (ratio <= 0.7) b.phase = 2;
    else b.phase = 1;
  },

  spawnResourceNode(statKey) {
    const s = this.state;
    if (s.resourceNodes.length >= 8) return;
    const spec = NODE_BY_STAT[statKey] || NODE_BY_STAT.custom;
    s.resourceNodes.push({
      id: "node_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      stat: statKey,
      label: spec.type,
      item: spec.item,
      x: 2 + Math.floor(Math.random() * 11),
      y: 1 + Math.floor(Math.random() * 7)
    });
  },

  rollDrop(quest, isElite) {
    const s = this.state;
    if (s.dailyDropsEarned >= DAILY_DROP_CAP) return null;
    const condSpec = FormulaCore.getConditionSpec(s.condition);
    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    const chance = (isElite ? 0.9 : 0.45) + condSpec.dropBonus + mod.dropChanceBonus + hMod.dropChanceBonus;
    if (Math.random() > Math.min(0.95, chance)) return null;

    const spec = NODE_BY_STAT[quest.stat] || NODE_BY_STAT.custom;
    const itemName = spec.item + " 조각";
    s.drops[itemName] = (s.drops[itemName] || 0) + 1;
    s.dailyDropsEarned += 1;
    if (!s.codex.includes(itemName)) {
      s.codex.push(itemName);
    }
    return itemName;
  },

  completeSelectedQuest(isElite = false) {
    const s = this.state;
    const quest = this.getSelectedQuest();
    if (!quest) return;
    if (quest.done) {
      this.setLog("이미 완료한 퀘스트입니다. '마지막 완료 취소'로 되돌릴 수 있어요.");
      return;
    }

    const petBreed = PetCore.getBreed(s.pet.breedId);
    const isChronosZeroCost =
      !isElite && petBreed.id === "chronos_clock_cat" && !s.pet.freeZeroCostUsedToday;
    const energyCost = isChronosZeroCost ? 0 : isElite ? 2 : 1;

    if (s.energy < energyCost) {
      this.setLog("에너지 부족 (필요 EN " + energyCost + ", 현재 EN " + s.energy + ")");
      return;
    }

    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    const coinCap = this.getDailyCoinCap();
    const branch = s.world.chosenBranches[s.monthNum];

    const prevSnapshot = {
      questId: quest.id,
      xp: s.xp,
      level: s.level,
      skillPoints: s.skillPoints,
      coins: s.coins,
      starlightSand: s.starlightSand,
      waterCans: s.waterCans,
      energy: s.energy,
      dailyDoneCount: s.dailyDoneCount,
      dailyCoinsEarned: s.dailyCoinsEarned,
      dailyDropsEarned: s.dailyDropsEarned,
      chapterProgress: s.chapterProgress || 0,
      statKey: quest.stat,
      prevStatVal: s.stats[quest.stat],
      bossHp: s.boss.hp,
      bossPhase: s.boss.phase,
      petExp: s.pet.exp,
      freeZeroCostUsedToday: s.pet.freeZeroCostUsedToday,
      drops: JSON.parse(JSON.stringify(s.drops)),
      codex: [...s.codex],
      nodesCount: s.resourceNodes.length
    };

    if (isChronosZeroCost) {
      s.pet.freeZeroCostUsedToday = true;
    }
    s.energy -= energyCost;
    quest.done = true;
    s.dailyDoneCount += 1;
    s.waterCans += 1;
    s.chapterProgress = Math.min(100, (s.chapterProgress || 0) + (isElite ? 35 : 25));

    const sandGain = (isElite ? 2 : 1) + (branch === "B" && s.monthNum === 3 ? 1 : 0);
    s.starlightSand += sandGain;

    const isFirstToday = s.dailyDoneCount === 1;
    const branchXpMult = branch === "B" && (s.monthNum === 1 || s.monthNum === 8) ? 0.1 : 0;
    const baseXpInfo = FormulaCore.computeQuestXp(quest, s.stats, s.condition, isElite);
    const extraMult =
      mod.xpMult +
      petBreed.xpBonus +
      hMod.xpMultBonus +
      branchXpMult +
      (isFirstToday ? mod.firstQuestBonus : 0) +
      (baseXpInfo.isWeak ? mod.weakBonusAdd : 0);
    const finalXp = Math.max(1, Math.round(baseXpInfo.xp * extraMult));
    this.applyXpGain(finalXp);

    const rawCoin = (quest.coinReward || 1) * (isElite ? 2 : 1) + mod.coinGainBonus + petBreed.coinBonus;
    const allowedCoin = Math.max(0, Math.min(rawCoin, coinCap - s.dailyCoinsEarned));
    s.coins += allowedCoin;
    s.dailyCoinsEarned += allowedCoin;

    const statGain = FormulaCore.computeStatGain(s.stats[quest.stat], isElite ? 0.45 : 0.25);
    s.stats[quest.stat] = Number(Math.min(10, s.stats[quest.stat] + statGain).toFixed(2));

    const branchBossMult =
      (branch === "B" && s.monthNum === 2) || (branch === "A" && s.monthNum === 4) ? 1.1 : 1.0;
    const bossInfo = FormulaCore.computeBossDamage(quest, s.stats, isElite);
    const finalBossDmg = Math.max(
      5,
      Math.round((bossInfo.dmg + petBreed.bossDmgBonus + hMod.bossDmgBonus) * mod.bossMult * branchBossMult)
    );
    s.boss.hp = Math.max(0, s.boss.hp - finalBossDmg);
    this.updateBossPhase();

    this.spawnResourceNode(quest.stat);
    s.pet.exp += (isElite ? 18 : 10) + mod.petExpBonus + hMod.petExpBonus;
    s.hitFlashTimer = 6;

    const droppedName = this.rollDrop(quest, isElite);
    prevSnapshot.droppedName = droppedName;
    s.completionHistory.push(prevSnapshot);

    const extras = ["스토리 " + s.chapterProgress + "%", "별빛모래+" + sandGain, "물+1통"];
    if (s.homestead && s.homestead.dishBuffActive) extras.push("요리버프");
    if (isChronosZeroCost) extras.push("시간되감기(EN 0)");
    if (baseXpInfo.isWeak) extras.push("약점XP+");
    if (bossInfo.isWeak) extras.push("약점보스1.5x");
    if (droppedName) extras.push("드롭:" + droppedName);

    this.setLog(
      quest.title +
        " 정화! +" +
        finalXp +
        "XP +" +
        allowedCoin +
        "C 보스-" +
        finalBossDmg +
        " [" +
        extras.join(" · ") +
        "]"
    );
  },

  undoLastQuest() {
    const s = this.state;
    const snap = s.completionHistory.pop();
    if (!snap) {
      this.setLog("되돌릴 완료 기록이 없습니다.");
      return;
    }

    const quest = s.quests.find((q) => q.id === snap.questId);
    if (quest) {
      quest.done = false;
      s.selectedQuestId = quest.id;
    }

    const keepPetExp = s.build.equippedPerks.includes("fail_data") ? 2 : 0;
    s.xp = snap.xp;
    s.level = snap.level;
    s.skillPoints = snap.skillPoints;
    s.coins = snap.coins;
    s.starlightSand = snap.starlightSand;
    s.waterCans = snap.waterCans;
    s.energy = snap.energy;
    s.dailyDoneCount = snap.dailyDoneCount;
    s.dailyCoinsEarned = snap.dailyCoinsEarned;
    s.dailyDropsEarned = snap.dailyDropsEarned;
    s.chapterProgress = snap.chapterProgress || 0;
    s.stats[snap.statKey] = snap.prevStatVal;
    s.boss.hp = snap.bossHp;
    s.boss.phase = snap.bossPhase;
    s.pet.exp = Math.max(snap.petExp, s.pet.exp - 10 + keepPetExp);
    s.pet.freeZeroCostUsedToday = snap.freeZeroCostUsedToday;
    s.drops = snap.drops;
    s.codex = snap.codex;
    if (s.resourceNodes.length > snap.nodesCount) {
      s.resourceNodes.length = snap.nodesCount;
    }

    this.setLog("완료 취소 원복 완료: " + (quest ? quest.title : snap.questId));
  },

  growFiveStatsBalanced() {
    const s = this.state;
    const hasMaster = s.build.equippedPerks.includes("routine_master");
    const base = hasMaster ? 0.29 : 0.25;
    const targets = ["health", "beauty", "intellect", "career", "mental"];
    targets.forEach((key) => {
      const gain = FormulaCore.computeStatGain(s.stats[key], base);
      s.stats[key] = Number(Math.min(10, s.stats[key] + gain).toFixed(2));
    });
    this.setLog("5개 핵심 스탯 균형 성장 완료");
  },

  careOrAddLivestock() {
    const s = this.state;
    const h = s.homestead;
    const list = Array.isArray(h.livestock) ? h.livestock : [];

    const uncared = list.find((a) => !a.caredToday);
    if (uncared) {
      uncared.caredToday = true;
      s.resources[uncared.product] = (s.resources[uncared.product] || 0) + 1;
      const codexTag = "축산:" + uncared.product;
      if (!s.codex.includes(codexTag)) s.codex.push(codexTag);
      this.setLog(uncared.name + " 돌봄 완료! " + uncared.product + " +1 획득");
      return;
    }

    if (list.length < MAX_LIVESTOCK) {
      if (s.coins < 4) {
        this.setLog("새 가축 입양 코인 부족 (필요 4C, 보유 " + s.coins + "C)");
        return;
      }
      s.coins -= 4;
      const typeSpec = LIVESTOCK_TYPES[list.length % LIVESTOCK_TYPES.length];
      list.push({
        typeId: typeSpec.id,
        name: typeSpec.name,
        product: typeSpec.product,
        caredToday: true
      });
      h.livestock = list;
      s.resources[typeSpec.product] = (s.resources[typeSpec.product] || 0) + 1;
      this.setLog(typeSpec.name + " 입양 완료! (" + list.length + "/" + MAX_LIVESTOCK + "마리 · " + typeSpec.product + " +1)");
      return;
    }

    this.setLog("오늘 가축 " + list.length + "/" + MAX_LIVESTOCK + "마리 돌봄을 이미 모두 마쳤습니다.");
  },

  cycleOrUpgradeStation() {
    const s = this.state;
    const h = s.homestead;
    const curIdx = (h.stationCursor || 0) % WORKSTATION_TYPES.length;
    const st = WORKSTATION_TYPES[curIdx];
    const curLv = Number((h.stationLevels && h.stationLevels[st.id]) || 1);
    const upgradeCost = 3 + curLv * 2;

    if (s.coins >= upgradeCost && curLv < 5) {
      s.coins -= upgradeCost;
      h.stationLevels[st.id] = curLv + 1;
      h.stationCursor = (curIdx + 1) % WORKSTATION_TYPES.length;
      this.setLog(st.name + " Lv." + h.stationLevels[st.id] + " 강화! (-" + upgradeCost + "C · " + st.effectLabel + ")");
      return;
    }

    h.stationCursor = (curIdx + 1) % WORKSTATION_TYPES.length;
    const nextSt = WORKSTATION_TYPES[h.stationCursor];
    const nextLv = Number((h.stationLevels && h.stationLevels[nextSt.id]) || 1);
    this.setLog("작업대 선택: " + nextSt.name + " Lv." + nextLv + " (" + nextSt.effectLabel + ")");
  },

  cookHomesteadDish() {
    const s = this.state;
    const h = s.homestead;
    const cropKeys = Object.keys(s.resources || {}).filter((k) => Number(s.resources[k] || 0) > 0);
    if (cropKeys.length > 0) {
      const ing = cropKeys[0];
      s.resources[ing] -= 1;
      if (s.resources[ing] <= 0) delete s.resources[ing];
      h.dishBuffActive = true;
      this.setLog("요리대 조리 완료(" + ing + " 1개 사용)! 오늘 요리 버프 활성화 (XP·코인상한 보너스)");
      return;
    }
    if (s.coins < 2) {
      this.setLog("요리 재료(작물/축산물)나 2C가 필요합니다.");
      return;
    }
    s.coins -= 2;
    h.dishBuffActive = true;
    this.setLog("요리대 간단 조리 완료(-2C)! 오늘 요리 버프 활성화");
  },

  cycleCoach() {
    const nextCoach = WorldEvents.getNextCoach(this.state.world.coachId);
    this.state.world.coachId = nextCoach.id;
    this.setLog(nextCoach.name + " (" + nextCoach.role + "): " + nextCoach.advice);
  },

  chooseBranch(choice) {
    const m = this.state.monthNum || 1;
    const ch = WorldEvents.getChapter(m);
    const label = choice === "A" ? ch.branchA : ch.branchB;
    this.state.world.chosenBranches[m] = choice;
    this.setLog(m + "월 분기 선택 [" + choice + "]: " + label);
  },

  advanceMonthChapter() {
    const s = this.state;
    const nextMonth = s.monthNum >= 12 ? 1 : s.monthNum + 1;
    s.monthNum = nextMonth;
    s.mapId = nextMonth;
    s.chapterProgress = 0;
    const arc = this.getStoryArc(nextMonth);
    this.setLog(arc.title + " 진입");
  },

  recordWeeklyReview(noteText = "") {
    const s = this.state;
    const snap = WorldEvents.createWeeklySnapshot(s, noteText);
    s.world.weeklySnapshots.push(snap);
    this.setLog("주간 리뷰 스냅샷 W" + snap.weekIndex + " 저장 완료 (총 " + s.world.weeklySnapshots.length + "건)");
  },

  cycleSelectedSkill() {
    const b = this.state.build;
    const idx = SKILL_CATALOG.findIndex((sk) => sk.id === b.selectedSkillId);
    const next = SKILL_CATALOG[(idx + 1) % SKILL_CATALOG.length];
    b.selectedSkillId = next.id;
    this.setLog("선택 스킬: " + next.name + " (" + next.desc + ")");
  },

  investSelectedSkill() {
    const s = this.state;
    if (s.skillPoints <= 0) {
      this.setLog("투자 가능한 스킬 포인트(SP)가 없습니다.");
      return;
    }
    const skId = s.build.selectedSkillId || SKILL_CATALOG[0].id;
    s.build.skillRanks[skId] = Number(s.build.skillRanks[skId] || 0) + 1;
    s.skillPoints -= 1;
    this.syncMaxEnergyWithBuild();
    const sk = BuildCore.getSkill(skId);
    this.setLog("스킬 투자: " + sk.name + " Lv." + s.build.skillRanks[skId] + " (남은 SP " + s.skillPoints + ")");
  },

  resetSkills() {
    const s = this.state;
    let refunded = 0;
    Object.values(s.build.skillRanks || {}).forEach((r) => {
      refunded += Number(r || 0);
    });
    s.build.skillRanks = {};
    s.skillPoints += refunded;
    this.syncMaxEnergyWithBuild();
    this.setLog("스킬 SP 초기화 완료 (" + refunded + " SP 환급)");
  },

  cycleEquippedPerk() {
    const s = this.state;
    const b = s.build;
    const mod = this.getBuildMod();
    const slotIdx = (b.perkCursor || 0) % mod.slotLimit;
    const currentId = b.equippedPerks[slotIdx];
    const catIdx = PERK_CATALOG.findIndex((p) => p.id === currentId);
    const nextPerk = PERK_CATALOG[(catIdx + 1) % PERK_CATALOG.length];
    b.equippedPerks[slotIdx] = nextPerk.id;
    b.perkCursor = (slotIdx + 1) % mod.slotLimit;
    this.setLog("퍽 슬롯 " + (slotIdx + 1) + " 교체 -> " + nextPerk.name);
  },

  unlockOrCycleRelic() {
    const s = this.state;
    const b = s.build;
    const locked = RELIC_CATALOG.find((r) => !b.ownedRelics.includes(r.id));
    if (!locked) {
      b.relicCursor = ((b.relicCursor || 0) + 1) % b.ownedRelics.length;
      const cur = BuildCore.getRelic(b.ownedRelics[b.relicCursor]);
      this.setLog("보유 유물 전체 해금됨 · 확인 중: " + cur.name + " (" + cur.passive + ")");
      return;
    }
    const cost = 8;
    if (s.coins < cost) {
      this.setLog("유물 해금 코인 부족 (필요 " + cost + "C, 보유 " + s.coins + "C)");
      return;
    }
    s.coins -= cost;
    b.ownedRelics.push(locked.id);
    this.setLog("유물 등록 완료: " + locked.name + " [" + locked.passive + "]");
  },

  cycleSelectedCoupon() {
    const b = this.state.build;
    const idx = REAL_COUPON_SHOP.findIndex((c) => c.id === b.selectedCouponId);
    const next = REAL_COUPON_SHOP[(idx + 1) % REAL_COUPON_SHOP.length];
    b.selectedCouponId = next.id;
    this.setLog("선택 쿠폰: " + next.name + " (" + next.cost + "C)");
  },

  buySelectedCoupon() {
    const s = this.state;
    const cpn = BuildCore.getCoupon(s.build.selectedCouponId);
    if (s.coins < cpn.cost) {
      this.setLog("코인 부족: " + cpn.name + "은 " + cpn.cost + "C가 필요합니다.");
      return;
    }
    s.coins -= cpn.cost;
    if (cpn.id === "cpn_rest_day") {
      s.restCoupons += 1;
    }
    s.build.redeemedCoupons.push(cpn.name + " (Day " + s.dayCount + ")");
    this.setLog("리얼 보상 쿠폰 교환 완료: " + cpn.name + " (-" + cpn.cost + "C)");
  },

  plantOrWaterFarm() {
    const s = this.state;
    const mapObj = this.getCurrentMap();
    const mod = this.getBuildMod();
    const farmBranchBonus = s.world.chosenBranches[s.monthNum] === "A" && s.monthNum === 1 ? 1 : 0;
    let plantedCount = 0;
    let wateredCount = 0;

    s.farmPlots.forEach((plot) => {
      if (!plot.cropName) {
        plot.cropName = mapObj.cropName;
        plot.daysGrown = 0;
        plot.daysReq = mapObj.growDaysReq;
        plot.wateredToday = false;
        plantedCount += 1;
      }
      if (plot.cropName && !plot.wateredToday && s.waterCans > 0) {
        s.waterCans -= 1;
        plot.wateredToday = true;
        plot.daysGrown = Math.min(plot.daysReq, plot.daysGrown + 1 + mod.farmGrowthBonus + farmBranchBonus);
        wateredCount += 1;
      }
    });

    if (plantedCount === 0 && wateredCount === 0) {
      this.setLog("물통이 부족하거나 오늘 물주기를 이미 마쳤습니다. (퀘스트 완료 시 물+1통)");
      return;
    }
    this.setLog("밭 작업: 파종 " + plantedCount + "칸, 물주기 " + wateredCount + "칸 (남은 물 " + s.waterCans + "통)");
  },

  harvestCrops() {
    const s = this.state;
    const mod = this.getBuildMod();
    const coinCap = this.getDailyCoinCap();
    let harvested = 0;
    let earnedCoins = 0;

    s.farmPlots.forEach((plot) => {
      if (plot.cropName && plot.daysGrown >= plot.daysReq) {
        harvested += 1;
        const rawC = 5 + mod.harvestCoinBonus;
        const allowed = Math.max(0, Math.min(rawC, coinCap - s.dailyCoinsEarned));
        s.coins += allowed;
        s.dailyCoinsEarned += allowed;
        earnedCoins += allowed;
        s.resources[plot.cropName] = (s.resources[plot.cropName] || 0) + 1;
        plot.cropName = null;
        plot.daysGrown = 0;
        plot.wateredToday = false;
      }
    });

    if (harvested === 0) {
      this.setLog("아직 수확할 만큼 자란 작물이 없습니다.");
      return;
    }
    this.setLog("작물 " + harvested + "칸 수확! +" + earnedCoins + "C");
  },

  gatherResourceNode() {
    const s = this.state;
    const cap = this.getDailyNodeCap();
    if (s.dailyNodesHarvested >= cap) {
      this.setLog("오늘 채집 상한(" + cap + "회)에 도달했습니다.");
      return;
    }
    if (!s.resourceNodes.length) {
      this.setLog("수확할 자원 노드가 없습니다. 퀘스트를 처치하면 노드가 생깁니다.");
      return;
    }
    const node = s.resourceNodes.shift();
    s.dailyNodesHarvested += 1;
    s.resources[node.item] = (s.resources[node.item] || 0) + 1;
    this.setLog("[" + node.label + "] 채집 완료: " + node.item + " +1 (" + s.dailyNodesHarvested + "/" + cap + ")");
  },

  summonPetWithSand() {
    const s = this.state;
    const p = s.pet;
    if ((s.starlightSand || 0) < SUMMON_SAND_COST) {
      this.setLog(
        "별빛 모래 부족 (소환 필요 " + SUMMON_SAND_COST + ", 보유 " + (s.starlightSand || 0) + " · 천장 " + (p.pityCount || 0) + "/10)"
      );
      return;
    }

    s.starlightSand -= SUMMON_SAND_COST;
    const owned = Array.isArray(p.ownedIds) ? p.ownedIds : [p.breedId];
    const result = PetCore.summonFromPool(p.pityCount, owned, false);

    p.pityCount = result.newPityCount;
    p.breedId = result.breed.id;
    p.soulShards = (p.soulShards || 0) + result.soulShardGain;
    p.snacks = (p.snacks || 0) + result.snackGain;
    if (!owned.includes(result.breed.id)) {
      owned.push(result.breed.id);
    }
    p.ownedIds = owned;

    const codexLabel = "펫:" + result.breed.name;
    if (!s.codex.includes(codexLabel)) {
      s.codex.push(codexLabel);
    }

    const dupMsg = result.isDuplicate
      ? "중복 소환 → 영혼 조각 +" + result.soulShardGain + ", 간식 +" + result.snackGain
      : "신규 4족 동반수 합류! (영혼 조각 +" + result.soulShardGain + ")";
    const pityMsg = result.isPityHit ? " [10회 천장 발동!]" : "";

    this.setLog(
      "소환 [" + result.breed.no + " " + result.breed.name + " (" + result.breed.grade + ")]" +
      pityMsg + " · " + dupMsg
    );
  },

  petPat() {
    const p = this.state.pet;
    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    p.affection = Math.min(100, (p.affection || 50) + 6);
    p.hunger = Math.max(30, Math.min(100, (p.hunger || 70) + 5));
    const expGain = 6 + mod.petExpBonus + hMod.petExpBonus;
    p.exp += expGain;
    const breed = PetCore.getBreed(p.breedId);
    this.setLog(breed.name + " [" + breed.personality + "] 교감! 호감도 " + p.affection + ", EXP+" + expGain);
  },

  feedPetSnack() {
    const p = this.state.pet;
    if ((p.snacks || 0) <= 0) {
      this.setLog("펫 간식이 없습니다.");
      return;
    }
    p.snacks -= 1;
    p.hunger = Math.min(100, (p.hunger || 70) + 20);
    p.affection = Math.min(100, (p.affection || 50) + 8);
    p.exp += 12;
    const breed = PetCore.getBreed(p.breedId);
    this.setLog(breed.name + " 간식 급여! 배부름 " + p.hunger + ", 호감도 " + p.affection + ", EXP+12");
  },

  cyclePet() {
    const p = this.state.pet;
    const owned = Array.isArray(p.ownedIds) && p.ownedIds.length ? p.ownedIds : PET_BREEDS.map((b) => b.id);
    const curIdx = owned.indexOf(p.breedId);
    const nextId = owned[(curIdx + 1) % owned.length];
    p.breedId = nextId;
    const breed = PetCore.getBreed(nextId);
    this.setLog("동반수 교체: [" + breed.no + "] " + breed.name + " (" + breed.personality + " · " + breed.skillName + ")");
  },

  evolvePet() {
    const res = PetCore.evolve(this.state.pet);
    if (!res.evolved) {
      const nextInfo = PetCore.getStageInfo(Math.min(4, this.state.pet.stage + 1));
      this.setLog("펫 진화 EXP 부족: " + this.state.pet.exp + "/" + nextInfo.reqExp);
      return;
    }
    this.state.pet = res.pet;
    const breed = PetCore.getBreed(this.state.pet.breedId);
    this.setLog("4족 진화 완료! " + breed.name + " -> " + this.state.pet.stage + "단계 (" + this.state.pet.sizePx + ")");
  },

  nextDay() {
    const s = this.state;
    const spec = FormulaCore.getConditionSpec(s.condition);
    const mod = this.getBuildMod();
    const petBreed = PetCore.getBreed(s.pet.breedId);
    const met = s.dailyDoneCount >= spec.minQuestsForDay;

    if (met) {
      s.streakDays += 1;
    } else if (s.streakDays > 0 && s.restCoupons > 0) {
      s.restCoupons -= 1;
    } else {
      s.streakDays = 0;
    }

    const restBonusXp = s.energy > 0 ? s.energy * 2 + mod.restBonusAdd : 0;
    if (restBonusXp > 0) {
      this.applyXpGain(restBonusXp);
    }

    if (s.energy > 0 && petBreed.coinBonus > 0) {
      const cap = this.getDailyCoinCap();
      const extraC = Math.min(s.energy * petBreed.coinBonus, Math.max(0, cap - s.dailyCoinsEarned));
      s.coins += extraC;
      s.dailyCoinsEarned += extraC;
    }

    if (s.condition === "hard" && petBreed.id === "dew_abyssinian_cat") {
      s.pet.snacks = (s.pet.snacks || 0) + 1;
    }

    s.pet.affection = Math.max(35, (s.pet.affection || 50) - 5);
    s.pet.hunger = Math.max(35, (s.pet.hunger || 70) - 10);
    s.pet.freeZeroCostUsedToday = false;

    if (s.homestead) {
      s.homestead.dishBuffActive = false;
      (s.homestead.livestock || []).forEach((a) => {
        a.caredToday = false;
      });
    }

    s.farmPlots.forEach((plot) => {
      plot.wateredToday = false;
    });

    s.dayCount += 1;
    s.monthNum = Math.min(12, Math.floor((s.dayCount - 1) / 30) + 1);
    this.syncMaxEnergyWithBuild();
    s.energy = s.maxEnergy;
    s.dailyDoneCount = 0;
    s.dailyCoinsEarned = 0;
    s.dailyDropsEarned = 0;
    s.dailyNodesHarvested = 0;
    s.quests = createDefaultQuests();
    s.selectedQuestId = s.quests[0].id;
    if (s.boss.hp === 0) {
      s.boss.hp = s.boss.maxHp;
      s.boss.phase = 1;
    }

    this.setLog(
      "Day " + s.dayCount + " (M" + s.monthNum + ") · 연속 " + s.streakDays + "일" +
      (restBonusXp > 0 ? " · 휴식XP+" + restBonusXp : "")
    );
  },

  move(dx, dy) {
    const s = this.state;
    const cols = 15;
    const rows = 10;
    const nx = s.x + dx;
    const ny = s.y + dy;
    const mapObj = this.getCurrentMap();

    if (nx >= cols && mapObj.nextId) {
      s.mapId = mapObj.nextId;
      s.monthNum = s.mapId;
      s.x = 0;
      s.y = Math.max(0, Math.min(rows - 1, ny));
      const nm = this.getCurrentMap();
      this.setLog("맵 이동: " + nm.id + "/12 " + nm.name);
      return;
    }
    if (nx < 0 && mapObj.prevId) {
      s.mapId = mapObj.prevId;
      s.monthNum = s.mapId;
      s.x = cols - 1;
      s.y = Math.max(0, Math.min(rows - 1, ny));
      const pm = this.getCurrentMap();
      this.setLog("맵 이동: " + pm.id + "/12 " + pm.name);
      return;
    }
    s.x = Math.max(0, Math.min(cols - 1, nx));
    s.y = Math.max(0, Math.min(rows - 1, ny));
  },

  saveJournal(text) {
    const clean = String(text || "").trim();
    if (!clean) {
      this.setLog("저장할 일지 내용을 입력하세요.");
      return;
    }
    const key = "Day" + this.state.dayCount;
    this.journals[key] = clean;
    try {
      localStorage.setItem(JOURNAL_SAVE_KEY, JSON.stringify(this.journals));
    } catch (e) {}
    this.setLog(key + " 일지 저장 완료 (기기 단독 보관)");
  },

  loadJournals() {
    try {
      const raw = localStorage.getItem(JOURNAL_SAVE_KEY);
      this.journals = raw ? JSON.parse(raw) : {};
    } catch (e) {
      this.journals = {};
    }
  },

  setLog(msg) {
    this.state.log = msg;
    this.saveToStorage();
  },

  saveToStorage() {
    try {
      localStorage.setItem(GAME_SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {}
  },

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(GAME_SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      this.state = {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) },
        build: {
          ...base.build,
          ...(parsed.build || {}),
          skillRanks: { ...base.build.skillRanks, ...((parsed.build && parsed.build.skillRanks) || {}) },
          equippedPerks: Array.isArray(parsed.build && parsed.build.equippedPerks)
            ? parsed.build.equippedPerks
            : base.build.equippedPerks,
          ownedRelics: Array.isArray(parsed.build && parsed.build.ownedRelics)
            ? parsed.build.ownedRelics
            : base.build.ownedRelics,
          redeemedCoupons: Array.isArray(parsed.build && parsed.build.redeemedCoupons)
            ? parsed.build.redeemedCoupons
            : base.build.redeemedCoupons
        },
        world: {
          ...base.world,
          ...(parsed.world || {}),
          chosenBranches: { ...base.world.chosenBranches, ...((parsed.world && parsed.world.chosenBranches) || {}) },
          weeklySnapshots: Array.isArray(parsed.world && parsed.world.weeklySnapshots)
            ? parsed.world.weeklySnapshots
            : base.world.weeklySnapshots
        },
        homestead: {
          ...base.homestead,
          ...(parsed.homestead || {}),
          livestock: Array.isArray(parsed.homestead && parsed.homestead.livestock)
            ? parsed.homestead.livestock.slice(0, MAX_LIVESTOCK)
            : base.homestead.livestock,
          stationLevels: {
            ...base.homestead.stationLevels,
            ...((parsed.homestead && parsed.homestead.stationLevels) || {})
          }
        },
        boss: { ...base.boss, ...(parsed.boss || {}) },
        pet: { ...base.pet, ...(parsed.pet || {}) },
        quests: Array.isArray(parsed.quests) && parsed.quests.length ? parsed.quests : base.quests,
        farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 6 ? parsed.farmPlots : base.farmPlots,
        resourceNodes: Array.isArray(parsed.resourceNodes) ? parsed.resourceNodes : [],
        completionHistory: Array.isArray(parsed.completionHistory) ? parsed.completionHistory : []
      };
    } catch (e) {
      this.state = createInitialState();
    }
  },

  importFromJsonText(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== "object" || !parsed.stats) {
        this.setLog("JSON 복원 실패: 세이브 형식이 올바르지 않습니다.");
        return false;
      }
      const base = createInitialState();
      this.state = {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...parsed.stats },
        build: {
          ...base.build,
          ...(parsed.build || {}),
          skillRanks: { ...base.build.skillRanks, ...((parsed.build && parsed.build.skillRanks) || {}) }
        },
        world: {
          ...base.world,
          ...(parsed.world || {}),
          chosenBranches: { ...base.world.chosenBranches, ...((parsed.world && parsed.world.chosenBranches) || {}) },
          weeklySnapshots: Array.isArray(parsed.world && parsed.world.weeklySnapshots)
            ? parsed.world.weeklySnapshots
            : base.world.weeklySnapshots
        },
        homestead: {
          ...base.homestead,
          ...(parsed.homestead || {}),
          livestock: Array.isArray(parsed.homestead && parsed.homestead.livestock)
            ? parsed.homestead.livestock.slice(0, MAX_LIVESTOCK)
            : base.homestead.livestock,
          stationLevels: {
            ...base.homestead.stationLevels,
            ...((parsed.homestead && parsed.homestead.stationLevels) || {})
          }
        },
        boss: { ...base.boss, ...(parsed.boss || {}) },
        pet: { ...base.pet, ...(parsed.pet || {}) },
        quests: Array.isArray(parsed.quests) && parsed.quests.length ? parsed.quests : base.quests,
        farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 6 ? parsed.farmPlots : base.farmPlots,
        resourceNodes: Array.isArray(parsed.resourceNodes) ? parsed.resourceNodes : [],
        completionHistory: Array.isArray(parsed.completionHistory) ? parsed.completionHistory : []
      };
      this.syncMaxEnergyWithBuild();
      this.setLog("JSON 복원 완료 (Day " + this.state.dayCount + ", Lv." + this.state.level + ")");
      return true;
    } catch (e) {
      this.setLog("JSON 파일 읽기 오류");
      return false;
    }
  },

  resetAll() {
    localStorage.removeItem(GAME_SAVE_KEY);
    this.state = createInitialState();
    this.setLog("게임 데이터 초기화 완료 (개인 일지는 유지됨)");
  },

  downloadFile(filename, mime, content) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  },

  exportJson() {
    this.downloadFile(
      "chronos-life-rpg-v2-save.json",
      "application/json;charset=utf-8",
      JSON.stringify(this.state, null, 2)
    );
    this.setLog("JSON 백업 내보내기 완료");
  },

  exportTxtJournal() {
    const entries = Object.entries(this.journals);
    const body = entries.length
      ? entries.map(([day, txt]) => "[" + day + "]\n" + txt).join("\n\n")
      : "[Day" + this.state.dayCount + "]\n" + this.state.log;
    this.downloadFile("chronos-journal.txt", "text/plain;charset=utf-8", body);
    this.setLog("TXT 일지 내보내기 완료");
  }
};

window.GameEngine = GameEngine;
