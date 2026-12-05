const GAME_SAVE_KEY = "chronos_life_rpg_v2_save";
const JOURNAL_SAVE_KEY = "chronos_life_rpg_v2_journal";
const DAILY_COIN_CAP_BASE = 12;
const DAILY_DROP_CAP = 5;
const DAILY_NODE_CAP_BASE = 6;
const SUMMON_SAND_COST = 3;
const MAX_LIVESTOCK = 3;

const LIVESTOCK_TYPES = [
  { id: "chicken", name: "닭", product: "달걀" },
  { id: "sheep", name: "양", product: "양털" },
  { id: "cow", name: "젖소", product: "우유" }
];

const WORKSTATION_TYPES = [
  { id: "kitchen", name: "요리대", effectLabel: "경험치 +8% · 금화 상한 +1" },
  { id: "forge", name: "대장간", effectLabel: "군주 피해 +4" },
  { id: "alchemy", name: "연금솥", effectLabel: "전리품 확률 +5%" },
  { id: "tailor", name: "재봉틀", effectLabel: "동반자 성장 +2" },
  { id: "study", name: "서재", effectLabel: "경험치 +5%" }
];

const NODE_BY_STAT = {
  health: { type: "광맥", item: "광석" },
  beauty: { type: "꽃밭", item: "허브" },
  intellect: { type: "지식수", item: "열매" },
  career: { type: "숲", item: "목재" },
  wealth: { type: "금맥", item: "금조각" },
  mental: { type: "호수", item: "물고기" },
  custom: { type: "흔적", item: "정수" }
};

function createEmptyStatMap(initialVal = 0) {
  return {
    health: initialVal,
    beauty: initialVal,
    intellect: initialVal,
    career: initialVal,
    wealth: initialVal,
    mental: initialVal,
    custom: initialVal
  };
}

function createDefaultStatGoals() {
  return {
    health: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 4, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    beauty: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 3, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    intellect: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 5, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    career: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 5, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    wealth: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 3, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    mental: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 4, dailyTarget: 1, repeat: true, dailyDone: 0, weeklyDone: 0 },
    custom: { weeklyGoal: "", dailyGoal: "", weeklyTarget: 3, dailyTarget: 1, repeat: false, dailyDone: 0, weeklyDone: 0 }
  };
}

function buildQuestsFromGoals(statGoals, extraCustomQuests = []) {
  const baseList = STAT_KEYS.map((statKey) => {
    const g = (statGoals && statGoals[statKey]) || {
      weeklyGoal: "",
      dailyGoal: "",
      weeklyTarget: 3,
      dailyTarget: 1,
      repeat: true,
      dailyDone: 0
    };
    const label = (typeof STAT_LABELS !== "undefined" && STAT_LABELS[statKey]) || statKey;
    const title =
      (g.dailyGoal && String(g.dailyGoal).trim()) ||
      (g.weeklyGoal && String(g.weeklyGoal).trim()) ||
      (label + " 목표");
    const hasCustomGoal = Boolean(
      (g.dailyGoal && String(g.dailyGoal).trim()) || (g.weeklyGoal && String(g.weeklyGoal).trim())
    );
    const dailyTarget = Math.max(1, Number(g.dailyTarget || 1));

    return {
      id: "q_goal_" + statKey,
      title,
      stat: statKey,
      difficulty: statKey === "career" ? "hard" : "normal",
      baseXp: hasCustomGoal ? 12 : 10,
      coinReward: statKey === "career" ? 2 : 1,
      bossDmg: statKey === "career" ? 16 : 12,
      repeat: g.repeat !== false,
      hasCustomGoal,
      done: Number(g.dailyDone || 0) >= dailyTarget
    };
  });

  const repeatedExtras = (Array.isArray(extraCustomQuests) ? extraCustomQuests : [])
    .filter((q) => q && q.repeat !== false)
    .map((q) => ({ ...q, done: false }));

  return [...baseList, ...repeatedExtras];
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
  const statGoals = createDefaultStatGoals();
  return {
    version: "2.8",
    dayCount: 1,
    monthNum: 1,
    chapterProgress: 0,
    oneThing: "오늘의 단 하나",
    streakDays: 0,
    restCoupons: 1,
    mapId: 1,
    x: 4,
    y: 5,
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
    weeklyQuestCount: 0,
    monthlyQuestCount: 0,
    totalHarvestCount: 0,
    dailyCoinsEarned: 0,
    dailyDropsEarned: 0,
    dailyNodesHarvested: 0,
    stats: createEmptyStatMap(2.0),
    weeklyStatDelta: createEmptyStatMap(0),
    monthlyStatDelta: createEmptyStatMap(0),
    statGoals,
    extraCustomQuests: [],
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
      weeklySnapshots: [],
      monthlySnapshots: []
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
    quests: buildQuestsFromGoals(statGoals, []),
    selectedQuestId: "q_goal_health",
    completionHistory: [],
    farmPlots: createInitialFarmPlots(),
    resourceNodes: [],
    resources: {},
    boss: {
      name: "군주",
      hp: 100,
      maxHp: 100,
      phase: 1
    },
    bossStreak: 0,
    bestBossStreak: 0,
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
    lastHitDmg: 0,
    petAnimTimer: 0,
    bossDefeatTimer: 0,
    bossSpawnTimer: 0,
    log: "여정 시작 준비 완료"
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
    this.syncQuestsWithGoals();
    return this.state;
  },

  formatPetGradeLabel(rawGrade) {
    const g = String(rawGrade || "").trim().toUpperCase();
    if (g === "SSR" || g === "S" || g === "전설") return "전설 등급";
    if (g === "SR" || g === "A" || g === "영웅") return "영웅 등급";
    if (g === "R" || g === "B" || g === "희귀") return "희귀 등급";
    return "일반 등급";
  },

  formatPetDisplayName(breed) {
    if (!breed) return "길들인 동반자";
    const nameMap = {
      ragdoll_blue_bicolor: "랙돌",
      chronos_clock_cat: "시계바늘 시간 고양이",
      dew_abyssinian_cat: "이슬비 사냥 고양이"
    };
    const rawId = String(breed.id || "").toLowerCase();
    if (rawId.includes("ragdoll")) {
      return "랙돌";
    }
    const rawName = String(breed.name || "").trim();
    if (rawName && /[가-힣]/.test(rawName)) {
      if (rawName.includes("랙돌")) return "랙돌";
      return rawName
        .replace(/블루\s*바이컬러\s*랙돌|달빛\s*솜털\s*고양이|솜털\s*랙돌/g, "랙돌")
        .replace(/\bCat\b/gi, "고양이")
        .replace(/\bChronos\b/gi, "시간")
        .replace(/\bDew\b/gi, "이슬");
    }
    return nameMap[breed.id] || "신비한 동반자";
  },

  getGrowthSummary() {
    const s = this.state;
    const weeklyDeltaMap = s.weeklyStatDelta || createEmptyStatMap(0);
    const weeklyStatGainTotal = ALL_STAT_KEYS.reduce(
      (sum, k) => sum + Number(weeklyDeltaMap[k] || 0),
      0
    );
    const weeklyGoalTargetSum = STAT_KEYS.reduce((sum, k) => {
      const g = (s.statGoals && s.statGoals[k]) || {};
      return sum + Math.max(1, Number(g.weeklyTarget || 3));
    }, 0);

    const h = s.homestead || {};
    const stLv = h.stationLevels || {};
    const stationTotalLv = WORKSTATION_TYPES.reduce(
      (sum, st) => sum + Number(stLv[st.id] || 1),
      0
    );
    const livestockCount = Array.isArray(h.livestock) ? h.livestock.length : 0;
    const plantedPlots = (s.farmPlots || []).filter((p) => Boolean(p.cropName)).length;
    const petOwnedCount = (s.pet && Array.isArray(s.pet.ownedIds) ? s.pet.ownedIds.length : 1);
    const codexCount = Array.isArray(s.codex) ? s.codex.length : 0;

    return {
      weeklyQuestCount: Number(s.weeklyQuestCount || 0),
      weeklyGoalTargetSum,
      weeklyStatGainTotal: Number(weeklyStatGainTotal.toFixed(2)),
      totalHarvestCount: Number(s.totalHarvestCount || 0),
      plantedPlots,
      livestockCount,
      stationTotalLv,
      petStage: Number((s.pet && s.pet.stage) || 1),
      petOwnedCount,
      codexCount
    };
  },

  evaluateMonthlyGrade(report = null) {
    const r = report || this.getMonthlyReport();
    const s = this.state;
    const streak = Number(s.streakDays || 0);
    const quests = Number(r.monthlyQuestCount || 0);
    const gain = Number(r.monthlyStatGainTotal || 0);
    const score = quests * 2 + gain * 10 + streak * 1.5;

    if (score >= 55 || (quests >= 22 && gain >= 2.5)) {
      return {
        grade: "S",
        title: "S등급 · 스스로를 증명한 달",
        message:
          "흔들리는 날에도 끝내 자기 자리를 지켜냈어. 이 여정의 흔적이 네가 마음을 다잡으면 해낼 수 있다는 증거야."
      };
    }
    if (score >= 36 || quests >= 15) {
      return {
        grade: "A",
        title: "A등급 · 단단하게 뿌리내린 달",
        message:
          "완벽하지 않았어도 멈추지 않고 한 걸음씩 쌓아 올렸어. 어제보다 깊어진 네 발걸음이 다음 달도 끌어줄 거야."
      };
    }
    if (score >= 20 || quests >= 8) {
      return {
        grade: "B",
        title: "B등급 · 끝내 다시 걸어낸 달",
        message:
          "중간에 숨 고르기가 있었어도 다시 돌아온 힘이 진짜야. 쌓인 작은 성취들이 다음 달의 발판이 돼."
      };
    }
    if (score >= 8 || quests >= 3) {
      return {
        grade: "C",
        title: "C등급 · 작은 불씨를 지켜낸 달",
        message:
          "많이 못 했다고 스스로를 몰아붙이지 마. 불씨를 꺼뜨리지 않고 여기까지 온 것만으로도 충분히 잘 버텨냈어."
      };
    }
    return {
      grade: "D",
      title: "D등급 · 다시 숨을 고르는 달",
      message:
        "무거운 시간이 있었어도 지금 다시 눈을 뜬 지금이 시작이야. 오늘은 딱 한 가지만 가볍게 해내 보자."
    };
  },

  getMonthlyReport() {
    const s = this.state;
    const mNum = Number(s.monthNum || 1);
    const arc = this.getStoryArc(mNum);
    const monthlyDeltaMap = s.monthlyStatDelta || createEmptyStatMap(0);
    const monthlyStatGainTotal = Number(
      ALL_STAT_KEYS.reduce((sum, k) => sum + Number(monthlyDeltaMap[k] || 0), 0).toFixed(2)
    );
    const summary = this.getGrowthSummary();
    const snapshots = (s.world && Array.isArray(s.world.monthlySnapshots)) ? s.world.monthlySnapshots : [];
    const lastSnapshot = snapshots.length ? snapshots[snapshots.length - 1] : null;

    let topStatKey = STAT_KEYS[0];
    ALL_STAT_KEYS.forEach((k) => {
      if (Number(monthlyDeltaMap[k] || 0) > Number(monthlyDeltaMap[topStatKey] || 0)) {
        topStatKey = k;
      }
    });

    const baseReport = {
      month: mNum,
      title: arc.title,
      monthlyQuestCount: Number(s.monthlyQuestCount || 0),
      monthlyStatGainTotal,
      topStatLabel: STAT_LABELS[topStatKey] || topStatKey,
      topStatGain: Number(monthlyDeltaMap[topStatKey] || 0),
      bossStreak: Number(s.bossStreak || 0),
      bestBossStreak: Number(s.bestBossStreak || 0),
      totalHarvestCount: summary.totalHarvestCount,
      stationTotalLv: summary.stationTotalLv,
      petStage: summary.petStage,
      codexCount: summary.codexCount,
      lastSnapshot
    };

    const gradeInfo = this.evaluateMonthlyGrade(baseReport);
    return {
      ...baseReport,
      grade: gradeInfo.grade,
      gradeTitle: gradeInfo.title,
      gradeMessage: gradeInfo.message
    };
  },

  syncQuestsWithGoals() {
    const s = this.state;
    const synced = buildQuestsFromGoals(s.statGoals, s.extraCustomQuests);
    const doneMap = {};
    (s.quests || []).forEach((q) => {
      if (q.done) doneMap[q.id] = true;
    });
    synced.forEach((q) => {
      if (doneMap[q.id]) q.done = true;
    });
    s.quests = synced;
    if (!s.quests.some((q) => q.id === s.selectedQuestId)) {
      s.selectedQuestId = s.quests[0] ? s.quests[0].id : null;
    }
  },

  saveStatGoal(statKey, weeklyGoal, dailyGoal, repeatEnabled, weeklyTarget = 3, dailyTarget = 1) {
    const s = this.state;
    const validKey = ALL_STAT_KEYS.includes(statKey) ? statKey : "health";
    if (!s.statGoals) s.statGoals = createDefaultStatGoals();
    const prev = s.statGoals[validKey] || { dailyDone: 0, weeklyDone: 0 };
    const cleanWeekly = String(weeklyGoal ?? "").trim();
    const cleanDaily = String(dailyGoal ?? "").trim();
    const safeWeeklyTarget = Math.max(1, Math.min(99, Number(weeklyTarget || 3)));
    const safeDailyTarget = Math.max(1, Math.min(99, Number(dailyTarget || 1)));

    s.statGoals[validKey] = {
      ...prev,
      weeklyGoal: cleanWeekly,
      dailyGoal: cleanDaily,
      weeklyTarget: safeWeeklyTarget,
      dailyTarget: safeDailyTarget,
      repeat: Boolean(repeatEnabled)
    };

    if (STAT_KEYS.includes(validKey)) {
      const qId = "q_goal_" + validKey;
      const existing = s.quests.find((q) => q.id === qId);
      const nextTitle = cleanDaily || cleanWeekly || (STAT_LABELS[validKey] + " 목표");
      if (existing) {
        existing.title = nextTitle;
        existing.repeat = Boolean(repeatEnabled);
        existing.done = Number(s.statGoals[validKey].dailyDone || 0) >= safeDailyTarget;
      }
      s.selectedQuestId = qId;
    } else {
      const title = cleanDaily || cleanWeekly;
      if (title) {
        const customQ = {
          id: "q_goal_custom_" + Date.now(),
          title,
          stat: "custom",
          difficulty: "normal",
          baseXp: 12,
          coinReward: 1,
          bossDmg: 13,
          repeat: Boolean(repeatEnabled),
          hasCustomGoal: true,
          done: false
        };
        s.extraCustomQuests = Array.isArray(s.extraCustomQuests) ? s.extraCustomQuests : [];
        s.extraCustomQuests.push(customQ);
        s.quests.push(customQ);
        s.selectedQuestId = customQ.id;
      }
    }

    this.setLog(
      STAT_LABELS[validKey] + " · 오늘 " + safeDailyTarget + "회 · 주간 " + safeWeeklyTarget + "회 · " + (repeatEnabled ? "매일 반복 켜짐" : "매일 반복 꺼짐")
    );
  },

  resetStatGoal(statKey) {
    const s = this.state;
    const validKey = ALL_STAT_KEYS.includes(statKey) ? statKey : "health";
    const defaults = createDefaultStatGoals()[validKey] || {
      weeklyGoal: "",
      dailyGoal: "",
      weeklyTarget: 3,
      dailyTarget: 1,
      repeat: true,
      dailyDone: 0,
      weeklyDone: 0
    };
    if (!s.statGoals) s.statGoals = createDefaultStatGoals();
    s.statGoals[validKey] = { ...defaults };

    if (STAT_KEYS.includes(validKey)) {
      const qId = "q_goal_" + validKey;
      const q = s.quests.find((item) => item.id === qId);
      if (q) {
        q.title = STAT_LABELS[validKey] + " 목표";
        q.repeat = defaults.repeat;
        q.hasCustomGoal = false;
        q.done = false;
      }
      s.selectedQuestId = qId;
    }

    this.setLog(STAT_LABELS[validKey] + " 목표 초기화 완료");
  },

  deleteStatGoalOrSelected(statKey) {
    const s = this.state;
    const selectedQ = this.getSelectedQuest();

    if (selectedQ && selectedQ.id && selectedQ.id.startsWith("q_goal_custom_")) {
      s.extraCustomQuests = (s.extraCustomQuests || []).filter((q) => q.id !== selectedQ.id);
      s.quests = (s.quests || []).filter((q) => q.id !== selectedQ.id);
      s.selectedQuestId = s.quests[0] ? s.quests[0].id : null;
      this.setLog("목표 삭제: " + selectedQ.title);
      return;
    }

    const validKey = ALL_STAT_KEYS.includes(statKey) ? statKey : "health";
    if (!s.statGoals) s.statGoals = createDefaultStatGoals();
    s.statGoals[validKey] = {
      weeklyGoal: "",
      dailyGoal: "",
      weeklyTarget: 1,
      dailyTarget: 1,
      repeat: false,
      dailyDone: 0,
      weeklyDone: 0
    };

    if (STAT_KEYS.includes(validKey)) {
      const qId = "q_goal_" + validKey;
      const q = s.quests.find((item) => item.id === qId);
      if (q) {
        q.title = STAT_LABELS[validKey] + " 목표 비움";
        q.repeat = false;
        q.hasCustomGoal = false;
        q.done = false;
      }
    }

    this.setLog(STAT_LABELS[validKey] + " 목표 비움 완료");
  },

  toggleGoalRepeat(statKey) {
    const s = this.state;
    const validKey = ALL_STAT_KEYS.includes(statKey) ? statKey : "health";
    if (!s.statGoals) s.statGoals = createDefaultStatGoals();
    const cur = s.statGoals[validKey] || { weeklyGoal: "", dailyGoal: "", repeat: true, dailyDone: 0, weeklyDone: 0 };
    cur.repeat = !(cur.repeat !== false);
    s.statGoals[validKey] = cur;
    const q = s.quests.find((item) => item.id === "q_goal_" + validKey);
    if (q) q.repeat = cur.repeat;
    this.setLog(STAT_LABELS[validKey] + " 반복 " + (cur.repeat ? "켜짐" : "꺼짐"));
    return cur.repeat;
  },

  getStoryArc(monthNum) {
    const ch =
      typeof WorldEvents !== "undefined" && WorldEvents.getChapter
        ? WorldEvents.getChapter(monthNum || this.state.monthNum || 1)
        : { month: 1, season: "설원", mapName: "오두막", branchA: "A", branchB: "B" };
    return {
      month: ch.month,
      title: ch.month + "월 · " + ch.mapName + " [" + ch.season + "]",
      premise: ch.branchA + " / " + ch.branchB
    };
  },

  setOneThing(text) {
    const clean = String(text || "").trim();
    if (!clean) {
      this.setLog("오늘의 단 하나를 적어 줘");
      return;
    }
    this.state.oneThing = clean;
    this.setLog("오늘의 단 하나: " + clean);
  },

  advanceStoryChapter() {
    const s = this.state;
    if ((s.chapterProgress || 0) < 100 && s.boss.hp > 0) {
      s.chapterProgress = Math.min(100, (s.chapterProgress || 0) + 25);
      this.setLog("여정 진척 " + s.chapterProgress + "%");
      return;
    }
    const nextMonth = s.monthNum >= 12 ? 1 : s.monthNum + 1;
    s.monthNum = nextMonth;
    s.mapId = nextMonth;
    s.chapterProgress = 0;
    s.boss.hp = s.boss.maxHp;
    s.boss.phase = 1;
    const arc = this.getStoryArc(nextMonth);
    this.setLog(arc.title);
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
      this.setLog("목표를 선택했어");
    }
  },

  addQuest(title, stat) {
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) {
      this.setLog("목표 이름을 적어 줘");
      return;
    }
    const validStat = ALL_STAT_KEYS.includes(stat) ? stat : "career";
    const newQ = {
      id: "q_custom_" + Date.now(),
      title: cleanTitle,
      stat: validStat,
      difficulty: "normal",
      baseXp: 12,
      coinReward: 1,
      bossDmg: 13,
      repeat: true,
      hasCustomGoal: true,
      done: false
    };
    this.state.extraCustomQuests = Array.isArray(this.state.extraCustomQuests) ? this.state.extraCustomQuests : [];
    this.state.extraCustomQuests.push(newQ);
    this.state.quests.push(newQ);
    this.state.selectedQuestId = newQ.id;
    this.setLog("새 목표 추가 · [" + STAT_LABELS[validStat] + "] " + cleanTitle);
  },

  setCondition(cond) {
    const spec = FormulaCore.getConditionSpec(cond);
    const s = this.state;
    s.condition = cond;
    this.syncMaxEnergyWithBuild();
    if (s.dayCount === 1 && s.dailyDoneCount === 0) {
      s.energy = s.maxEnergy;
    }
    this.setLog(spec.label + " · 최대 기력 " + s.maxEnergy);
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
      x: 2 + Math.floor(Math.random() * 8),
      y: 2 + Math.floor(Math.random() * 6)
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
    const itemName = spec.item;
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
      this.setLog("이미 마친 목표야");
      return;
    }

    const petBreed = PetCore.getBreed(s.pet.breedId);
    const isChronosZeroCost =
      !isElite && petBreed.id === "chronos_clock_cat" && !s.pet.freeZeroCostUsedToday;
    const energyCost = isChronosZeroCost ? 0 : isElite ? 2 : 1;

    if (s.energy < energyCost) {
      this.setLog("기력이 부족해 (" + s.energy + "/" + energyCost + ")");
      return;
    }

    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    const coinCap = this.getDailyCoinCap();
    const branch = s.world.chosenBranches[s.monthNum];

    if (!s.weeklyStatDelta) s.weeklyStatDelta = createEmptyStatMap(0);
    if (!s.monthlyStatDelta) s.monthlyStatDelta = createEmptyStatMap(0);
    const goalEntry = s.statGoals && s.statGoals[quest.stat];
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
      weeklyQuestCount: Number(s.weeklyQuestCount || 0),
      monthlyQuestCount: Number(s.monthlyQuestCount || 0),
      dailyCoinsEarned: s.dailyCoinsEarned,
      dailyDropsEarned: s.dailyDropsEarned,
      chapterProgress: s.chapterProgress || 0,
      statKey: quest.stat,
      prevStatVal: s.stats[quest.stat],
      prevWeeklyDeltaVal: Number(s.weeklyStatDelta[quest.stat] || 0),
      prevMonthlyDeltaVal: Number(s.monthlyStatDelta[quest.stat] || 0),
      prevGoalDailyDone: goalEntry ? Number(goalEntry.dailyDone || 0) : 0,
      prevGoalWeeklyDone: goalEntry ? Number(goalEntry.weeklyDone || 0) : 0,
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
    s.weeklyQuestCount = Number(s.weeklyQuestCount || 0) + 1;
    s.monthlyQuestCount = Number(s.monthlyQuestCount || 0) + 1;
    s.waterCans += 1;
    s.chapterProgress = Math.min(100, (s.chapterProgress || 0) + (isElite ? 35 : 25));

    if (goalEntry) {
      goalEntry.dailyDone = Number(goalEntry.dailyDone || 0) + 1;
      goalEntry.weeklyDone = Number(goalEntry.weeklyDone || 0) + 1;
    }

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

    const prevStat = Number(s.stats[quest.stat] || 0);
    const statGain = FormulaCore.computeStatGain(prevStat, isElite ? 0.45 : 0.25);
    const nextStat = Number(Math.min(10, prevStat + statGain).toFixed(2));
    const actualStatGain = Number((nextStat - prevStat).toFixed(2));
    s.stats[quest.stat] = nextStat;
    s.weeklyStatDelta[quest.stat] = Number(
      (Number(s.weeklyStatDelta[quest.stat] || 0) + actualStatGain).toFixed(2)
    );
    s.monthlyStatDelta[quest.stat] = Number(
      (Number(s.monthlyStatDelta[quest.stat] || 0) + actualStatGain).toFixed(2)
    );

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
    s.hitFlashTimer = 10;
    s.lastHitDmg = finalBossDmg;
    s.petAnimTimer = 10;

    let defeatBonusText = "";
    if (s.boss.hp <= 0) {
      s.bossStreak = Number(s.bossStreak || 0) + 1;
      s.bestBossStreak = Math.max(Number(s.bestBossStreak || 0), s.bossStreak);
      const streak = s.bossStreak;

      const coinCapAfter = this.getDailyCoinCap();
      const bonusCoinRaw = 2 + Math.min(4, streak);
      const bonusCoin = Math.max(0, Math.min(bonusCoinRaw, coinCapAfter - s.dailyCoinsEarned));
      const bonusSand = streak >= 3 ? 2 : 1;
      const bonusXp = 15 * streak;

      s.coins += bonusCoin;
      s.dailyCoinsEarned += bonusCoin;
      s.starlightSand = Number(s.starlightSand || 0) + bonusSand;
      this.applyXpGain(bonusXp);

      const nextMaxHp = Math.min(250, Math.round((s.boss.maxHp || 100) + 15));
      const bossNames = ["군주", "심연의 군주", "철갑 군주", "황혼의 군주", "폭풍 군주"];
      const currentIdx = bossNames.indexOf(s.boss.name);
      const nextBossName = bossNames[(currentIdx + 1) % bossNames.length];

      s.boss.name = nextBossName;
      s.boss.maxHp = nextMaxHp;
      s.boss.hp = nextMaxHp;
      s.boss.phase = 1;
      s.bossDefeatTimer = 18;
      s.bossSpawnTimer = 18;
      defeatBonusText =
        " · 군주 제압 (" + streak + "연승)! 금화 +" + bonusCoin + " · 별빛 모래 +" + bonusSand + " · 경험치 +" + bonusXp + " · " +
        nextBossName + " 출현!";
    }

    const droppedName = this.rollDrop(quest, isElite);
    prevSnapshot.droppedName = droppedName;
    s.completionHistory.push(prevSnapshot);

    this.setLog(
      "피해 -" + finalBossDmg +
      (bossInfo.isWeak ? " (약점 공략!)" : "") +
      " · 경험치 +" + finalXp + " · 금화 +" + allowedCoin +
      " · " + STAT_LABELS[quest.stat] + " +" + actualStatGain.toFixed(2) +
      (droppedName ? " · 획득 +" + droppedName : "") +
      defeatBonusText
    );
  },

  completeMiniStep() {
    const s = this.state;
    const weakKey = typeof FormulaCore !== "undefined" ? FormulaCore.getWeakestStatKey(s.stats) : "health";
    const targetQ =
      this.getSelectedQuest() ||
      s.quests.find((q) => q.stat === weakKey && !q.done) ||
      s.quests.find((q) => !q.done);

    if (!targetQ) {
      this.setLog("오늘의 작은 걸음을 이미 마쳤어");
      return;
    }

    if (targetQ.done) {
      const nextOpen = s.quests.find((q) => !q.done);
      if (nextOpen) {
        s.selectedQuestId = nextOpen.id;
      }
    }
    this.completeSelectedQuest(false);
  },

  undoLastQuest() {
    const s = this.state;
    const snap = s.completionHistory.pop();
    if (!snap) {
      this.setLog("되돌릴 행동이 없어");
      return;
    }

    const quest = s.quests.find((q) => q.id === snap.questId);
    if (quest) {
      quest.done = false;
      s.selectedQuestId = quest.id;
    }

    if (s.statGoals && s.statGoals[snap.statKey]) {
      s.statGoals[snap.statKey].dailyDone = snap.prevGoalDailyDone;
      s.statGoals[snap.statKey].weeklyDone = snap.prevGoalWeeklyDone;
    }
    if (!s.weeklyStatDelta) s.weeklyStatDelta = createEmptyStatMap(0);
    if (!s.monthlyStatDelta) s.monthlyStatDelta = createEmptyStatMap(0);
    s.weeklyStatDelta[snap.statKey] = snap.prevWeeklyDeltaVal;
    s.monthlyStatDelta[snap.statKey] = snap.prevMonthlyDeltaVal;

    const keepPetExp = s.build.equippedPerks.includes("fail_data") ? 2 : 0;
    s.xp = snap.xp;
    s.level = snap.level;
    s.skillPoints = snap.skillPoints;
    s.coins = snap.coins;
    s.starlightSand = snap.starlightSand;
    s.waterCans = snap.waterCans;
    s.energy = snap.energy;
    s.dailyDoneCount = snap.dailyDoneCount;
    s.weeklyQuestCount = Number(snap.weeklyQuestCount || 0);
    s.monthlyQuestCount = Number(snap.monthlyQuestCount || 0);
    s.dailyCoinsEarned = snap.dailyCoinsEarned;
    s.dailyDropsEarned = snap.dailyDropsEarned;
    s.chapterProgress = snap.chapterProgress || 0;
    s.stats[snap.statKey] = snap.prevStatVal;
    s.boss.hp = snap.bossHp;
    s.boss.phase = snap.bossPhase;
    s.bossStreak = 0;
    s.pet.exp = Math.max(snap.petExp, s.pet.exp - 10 + keepPetExp);
    s.pet.freeZeroCostUsedToday = snap.freeZeroCostUsedToday;
    s.drops = snap.drops;
    s.codex = snap.codex;
    if (s.resourceNodes.length > snap.nodesCount) {
      s.resourceNodes.length = snap.nodesCount;
    }

    this.setLog("직전 행동 되돌리기 완료");
  },

  careOrAddLivestock() {
    const s = this.state;
    const h = s.homestead;
    const list = Array.isArray(h.livestock) ? h.livestock : [];

    const uncared = list.find((a) => !a.caredToday);
    if (uncared) {
      uncared.caredToday = true;
      s.resources[uncared.product] = (s.resources[uncared.product] || 0) + 1;
      s.petAnimTimer = 8;
      const codexTag = "축산:" + uncared.product;
      if (!s.codex.includes(codexTag)) s.codex.push(codexTag);
      this.setLog(uncared.name + " 돌봄 완료 · " + uncared.product + " +1");
      return;
    }

    if (list.length < MAX_LIVESTOCK) {
      if (s.coins < 4) {
        this.setLog("새 가축을 맞으려면 금화 4개가 필요해");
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
      s.petAnimTimer = 8;
      this.setLog(typeSpec.name + " 합류 (" + list.length + "/3마리)");
      return;
    }

    this.setLog("오늘 가축 돌봄을 모두 마쳤어 (3/3)");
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
      this.setLog(st.name + " " + h.stationLevels[st.id] + "단계 정비 완료 (금화 -" + upgradeCost + ")");
      return;
    }

    h.stationCursor = (curIdx + 1) % WORKSTATION_TYPES.length;
    const nextSt = WORKSTATION_TYPES[h.stationCursor];
    const nextLv = Number((h.stationLevels && h.stationLevels[nextSt.id]) || 1);
    this.setLog(nextSt.name + " " + nextLv + "단계 · " + nextSt.effectLabel);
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
      s.petAnimTimer = 8;
      this.setLog("정성 요리 완성 · " + ing + " 1개 사용");
      return;
    }
    if (s.coins < 2) {
      this.setLog("재료나 금화 2개가 필요해");
      return;
    }
    s.coins -= 2;
    h.dishBuffActive = true;
    s.petAnimTimer = 8;
    this.setLog("정성 요리 완성 · 금화 2개 사용");
  },

  cycleCoach() {
    const nextCoach = WorldEvents.getNextCoach(this.state.world.coachId);
    this.state.world.coachId = nextCoach.id;
    this.setLog("길잡이: " + nextCoach.name + " · " + nextCoach.role);
  },

  chooseBranch(choice) {
    const m = this.state.monthNum || 1;
    const ch = WorldEvents.getChapter(m);
    const label = choice === "A" ? ch.branchA : ch.branchB;
    this.state.world.chosenBranches[m] = choice;
    this.setLog(m + "월 분기 선택(" + choice + ") · " + label);
  },

  advanceMonthChapter() {
    const s = this.state;
    const nextMonth = s.monthNum >= 12 ? 1 : s.monthNum + 1;
    s.monthNum = nextMonth;
    s.mapId = nextMonth;
    s.chapterProgress = 0;
    const arc = this.getStoryArc(nextMonth);
    this.setLog(arc.title);
  },

  unlockSkillById(skillId) {
    const s = this.state;
    const sk = BuildCore.getSkill(skillId);
    if (!sk) return;
    const curRank = Number((s.build.skillRanks && s.build.skillRanks[sk.id]) || 0);
    s.build.selectedSkillId = sk.id;

    if (curRank >= sk.maxRank) {
      this.setLog(sk.name + " 최고 단계 도달");
      return;
    }
    if (s.skillPoints <= 0) {
      this.setLog("숙련 점수가 부족해");
      return;
    }

    s.build.skillRanks[sk.id] = curRank + 1;
    s.skillPoints -= 1;
    this.syncMaxEnergyWithBuild();
    this.setLog(sk.name + " " + s.build.skillRanks[sk.id] + "단계 달성 (남은 숙련 점수 " + s.skillPoints + ")");
  },

  togglePerkSlot(slotIndex) {
    const s = this.state;
    const b = s.build;
    const mod = this.getBuildMod();
    const limit = mod.slotLimit;
    if (slotIndex < 0 || slotIndex >= limit) {
      this.setLog("아직 열리지 않은 슬롯이야");
      return;
    }

    const currentId = b.equippedPerks[slotIndex];
    if (currentId) {
      const removed = BuildCore.getPerk(currentId);
      b.equippedPerks[slotIndex] = null;
      this.setLog(removed.name + " 장착 해제");
      return;
    }

    const usedIds = new Set(b.equippedPerks.filter(Boolean));
    const candidate = PERK_CATALOG.find((p) => !usedIds.has(p.id)) || PERK_CATALOG[slotIndex % PERK_CATALOG.length];
    b.equippedPerks[slotIndex] = candidate.id;
    this.setLog(candidate.name + " 장착 완료");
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
      this.setLog("물뿌리개가 부족하거나 오늘 물주기를 마쳤어");
      return;
    }
    s.petAnimTimer = 6;
    this.setLog("씨앗 " + plantedCount + "칸 · 물주기 " + wateredCount + "칸 · 남은 물뿌리개 " + s.waterCans);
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
        s.totalHarvestCount = Number(s.totalHarvestCount || 0) + 1;
        const rawC = 5 + mod.harvestCoinBonus;
        const allowed = Math.max(0, Math.min(rawC, coinCap - s.dailyCoinsEarned));
        s.coins += allowed;
        s.dailyCoinsEarned += allowed;
        earnedCoins += allowed;
        s.resources[plot.cropName] = (s.resources[plot.cropName] || 0) + 1;
        if (!s.codex.includes("작물:" + plot.cropName)) {
          s.codex.push("작물:" + plot.cropName);
        }
        plot.cropName = null;
        plot.daysGrown = 0;
        plot.wateredToday = false;
      }
    });

    if (harvested === 0) {
      this.setLog("아직 거둘 수 있는 작물이 없어");
      return;
    }
    s.petAnimTimer = 10;
    this.setLog(
      "★수확 " + harvested + "개 · 금화 +" + earnedCoins +
      " (누적 수확 " + s.totalHarvestCount + "회)"
    );
  },

  gatherResourceNode() {
    const s = this.state;
    const cap = this.getDailyNodeCap();
    if (s.dailyNodesHarvested >= cap) {
      this.setLog("오늘 채집 횟수를 모두 썼어 (" + cap + "회)");
      return;
    }
    if (!s.resourceNodes.length) {
      this.setLog("주변에 채집할 흔적이 없어");
      return;
    }
    const node = s.resourceNodes.shift();
    s.dailyNodesHarvested += 1;
    s.resources[node.item] = (s.resources[node.item] || 0) + 1;
    if (!s.codex.includes(node.item)) {
      s.codex.push(node.item);
    }
    s.petAnimTimer = 6;
    this.setLog(node.item + " +1 획득 (" + s.dailyNodesHarvested + "/" + cap + "회)");
  },

  gatherFromSpot(spotType) {
    const s = this.state;
    if (spotType === "farm") {
      const hasReady = s.farmPlots.some((p) => p.cropName && p.daysGrown >= p.daysReq);
      if (hasReady) this.harvestCrops();
      else this.plantOrWaterFarm();
      return;
    }
    if (spotType === "ore") {
      if (s.resourceNodes.length > 0) {
        this.gatherResourceNode();
        return;
      }
      const cap = this.getDailyNodeCap();
      if (s.dailyNodesHarvested >= cap) {
        this.setLog("오늘 채집 횟수를 모두 썼어 (" + cap + "회)");
        return;
      }
      s.dailyNodesHarvested += 1;
      s.resources["광석"] = (s.resources["광석"] || 0) + 1;
      if (!s.codex.includes("광석")) s.codex.push("광석");
      s.petAnimTimer = 6;
      this.setLog("광석 +1 획득 (" + s.dailyNodesHarvested + "/" + cap + "회)");
      return;
    }
    if (spotType === "fishing") {
      const cap = this.getDailyNodeCap();
      if (s.dailyNodesHarvested >= cap) {
        this.setLog("오늘 채집 횟수를 모두 썼어 (" + cap + "회)");
        return;
      }
      s.dailyNodesHarvested += 1;
      s.resources["물고기"] = (s.resources["물고기"] || 0) + 1;
      if (!s.codex.includes("물고기")) s.codex.push("물고기");
      s.petAnimTimer = 6;
      this.setLog("물고기 +1 획득 (" + s.dailyNodesHarvested + "/" + cap + "회)");
    }
  },

  summonPetWithSand() {
    const s = this.state;
    const p = s.pet;
    if ((s.starlightSand || 0) < SUMMON_SAND_COST) {
      this.setLog("별빛 모래 " + (s.starlightSand || 0) + "/3개 · 소환 천장 " + (p.pityCount || 0) + "/10");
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
    s.petAnimTimer = 12;

    const codexLabel = "동반자:" + this.formatPetDisplayName(result.breed);
    if (!s.codex.includes(codexLabel)) {
      s.codex.push(codexLabel);
    }

    const displayPetName = this.formatPetDisplayName(result.breed);
    const gradeLabel = this.formatPetGradeLabel(result.breed.grade);
    this.setLog(
      "✨ " + displayPetName + " (" + gradeLabel + ")" +
      (result.isPityHit ? " · 소환 천장 달성!" : "") +
      (result.isDuplicate ? " · 영혼 조각 +" + result.soulShardGain : " · 새로 합류!")
    );
  },

  petPat() {
    const s = this.state;
    const p = s.pet;
    const mod = this.getBuildMod();
    const hMod = this.getHomesteadMod();
    p.affection = Math.min(100, (p.affection || 50) + 6);
    p.hunger = Math.max(30, Math.min(100, (p.hunger || 70) + 5));
    const expGain = 6 + mod.petExpBonus + hMod.petExpBonus;
    p.exp += expGain;
    s.petAnimTimer = 10;
    const breed = PetCore.getBreed(p.breedId);
    this.setLog(this.formatPetDisplayName(breed) + " 쓰다듬기 · 친밀도 " + p.affection + " · 성장 +" + expGain);
  },

  feedPetSnack() {
    const s = this.state;
    const p = s.pet;
    if ((p.snacks || 0) <= 0) {
      this.setLog("동반자 간식이 없어");
      return;
    }
    p.snacks -= 1;
    p.hunger = Math.min(100, (p.hunger || 70) + 20);
    p.affection = Math.min(100, (p.affection || 50) + 8);
    p.exp += 12;
    s.petAnimTimer = 10;
    const breed = PetCore.getBreed(p.breedId);
    this.setLog(this.formatPetDisplayName(breed) + " 간식 먹임 · 포만감 " + p.hunger + " · 성장 +12");
  },

  evolvePet() {
    const s = this.state;
    const res = PetCore.evolve(s.pet);
    if (!res.evolved) {
      const nextInfo = PetCore.getStageInfo(Math.min(4, s.pet.stage + 1));
      this.setLog("성장 " + s.pet.exp + "/" + nextInfo.reqExp);
      return;
    }
    s.pet = res.pet;
    s.petAnimTimer = 14;
    const breed = PetCore.getBreed(s.pet.breedId);
    this.setLog(this.formatPetDisplayName(breed) + " · " + s.pet.stage + "단계 성장!");
  },

  nextDay() {
    const s = this.state;
    const spec = FormulaCore.getConditionSpec(s.condition);
    const mod = this.getBuildMod();
    const petBreed = PetCore.getBreed(s.pet.breedId);
    const met = s.dailyDoneCount >= spec.minQuestsForDay;

    if (met) {
      s.streakDays += 1;
    } else if (s.streakDays > 0 && Number(s.restCoupons || 0) > 0) {
      s.restCoupons = Math.max(0, Number(s.restCoupons || 0) - 1);
      this.setLog("휴식 쿠폰 1회 사용 · 연속 " + s.streakDays + "일 유지");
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
    s.bossStreak = 0;

    if (s.homestead) {
      s.homestead.dishBuffActive = false;
      (s.homestead.livestock || []).forEach((a) => {
        a.caredToday = false;
      });
    }

    s.farmPlots.forEach((plot) => {
      plot.wateredToday = false;
    });

    const prevMonth = Number(s.monthNum || 1);
    s.dayCount += 1;
    const isNewWeek = (s.dayCount - 1) % 7 === 0;
    if (isNewWeek) {
      const summary = this.getGrowthSummary();
      if (!s.world) s.world = { coachId: "serena", chosenBranches: {}, weeklySnapshots: [], monthlySnapshots: [] };
      s.world.weeklySnapshots = Array.isArray(s.world.weeklySnapshots) ? s.world.weeklySnapshots : [];
      s.world.weeklySnapshots.push({
        week: Math.floor((s.dayCount - 1) / 7),
        questsDone: summary.weeklyQuestCount,
        statGain: summary.weeklyStatGainTotal,
        level: s.level
      });
      s.weeklyQuestCount = 0;
      s.weeklyStatDelta = createEmptyStatMap(0);
    }

    if (s.statGoals) {
      ALL_STAT_KEYS.forEach((k) => {
        if (!s.statGoals[k]) return;
        s.statGoals[k].dailyDone = 0;
        if (isNewWeek) {
          s.statGoals[k].weeklyDone = 0;
        }
      });
    }

    const nextMonth = Math.min(12, Math.floor((s.dayCount - 1) / 30) + 1);
    if (nextMonth !== prevMonth) {
      const mReport = this.getMonthlyReport();
      if (!s.world) s.world = { coachId: "serena", chosenBranches: {}, weeklySnapshots: [], monthlySnapshots: [] };
      s.world.monthlySnapshots = Array.isArray(s.world.monthlySnapshots) ? s.world.monthlySnapshots : [];
      s.world.monthlySnapshots.push({
        month: prevMonth,
        questsDone: mReport.monthlyQuestCount,
        statGain: mReport.monthlyStatGainTotal,
        level: s.level
      });
      s.monthlyQuestCount = 0;
      s.monthlyStatDelta = createEmptyStatMap(0);
    }
    s.monthNum = nextMonth;
    s.mapId = nextMonth;

    if (isNewWeek || nextMonth !== prevMonth) {
      s.restCoupons = Math.min(1, Number(s.restCoupons || 0) + 1);
    }

    this.syncMaxEnergyWithBuild();
    s.energy = s.maxEnergy;
    s.dailyDoneCount = 0;
    s.dailyCoinsEarned = 0;
    s.dailyDropsEarned = 0;
    s.dailyNodesHarvested = 0;
    s.quests = buildQuestsFromGoals(s.statGoals, s.extraCustomQuests);
    s.selectedQuestId = s.quests[0] ? s.quests[0].id : null;
    if (s.boss.hp === 0) {
      s.boss.hp = s.boss.maxHp;
      s.boss.phase = 1;
    }

    this.setLog(
      s.dayCount + "일차 시작 · 연속 " + s.streakDays + "일" +
      (nextMonth !== prevMonth ? " · " + nextMonth + "월 결산 갱신" : "") +
      (isNewWeek ? " · 새 주간 시작" : "") +
      (restBonusXp > 0 ? " · 여운 경험치 +" + restBonusXp : "")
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
      s.y = Math.max(1, Math.min(rows - 2, ny));
      const nm = this.getCurrentMap();
      this.setLog(nm.id + "/12월 · " + nm.name);
      return;
    }
    if (nx < 0 && mapObj.prevId) {
      s.mapId = mapObj.prevId;
      s.monthNum = s.mapId;
      s.x = cols - 1;
      s.y = Math.max(1, Math.min(rows - 2, ny));
      const pm = this.getCurrentMap();
      this.setLog(pm.id + "/12월 · " + pm.name);
      return;
    }

    const clampedX = Math.max(1, Math.min(cols - 2, nx));
    const clampedY = Math.max(1, Math.min(rows - 2, ny));

    const isBlockedByBoss =
      clampedX >= 11 && clampedX <= 12 && clampedY >= 2 && clampedY <= 4;
    if (isBlockedByBoss) {
      this.setLog("군주 앞 · 클릭하면 교전해");
      return;
    }

    s.x = clampedX;
    s.y = clampedY;
  },

  saveJournal(text) {
    const clean = String(text || "").trim();
    if (!clean) {
      this.setLog("적힌 내용이 없어");
      return;
    }
    const key = this.state.dayCount + "일차";
    this.journals[key] = clean;
    try {
      localStorage.setItem(JOURNAL_SAVE_KEY, JSON.stringify(this.journals));
    } catch (e) {}
    this.setLog(key + " 여정 기록 완료");
  },

  loadJournals() {
    try {
      const raw = localStorage.getItem(JOURNAL_SAVE_KEY);
      this.journals = raw ? JSON.parse(raw) : {};
    } catch (e) {
      this.journals = {};
    }
  },

  parseJournalDayNumber(keyOrDate) {
    const raw = String(keyOrDate || "").trim();
    if (!raw) return null;

    const dayMatch = raw.match(/day\s*(\d+)|d\s*(\d+)|(\d+)\s*일/i);
    if (dayMatch) {
      const n = Number(dayMatch[1] || dayMatch[2] || dayMatch[3]);
      return Number.isFinite(n) && n > 0 ? n : null;
    }

    const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      const targetTs = Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
      const baseDate = this.state && this.state.startDate ? String(this.state.startDate) : null;
      if (baseDate && /^\d{4}-\d{1,2}-\d{1,2}$/.test(baseDate)) {
        const [by, bm, bd] = baseDate.split("-").map(Number);
        const baseTs = Date.UTC(by, bm - 1, bd);
        const diffDays = Math.floor((targetTs - baseTs) / 86400000) + 1;
        return diffDays > 0 ? diffDays : 1;
      }
      return Math.floor(targetTs / 86400000);
    }

    const numOnly = Number(raw);
    if (Number.isFinite(numOnly) && numOnly > 0) {
      return Math.floor(numOnly);
    }
    return null;
  },

  getFilteredJournals(options = {}) {
    const startRaw = options.start ?? options.startDay ?? options.from ?? "";
    const endRaw = options.end ?? options.endDay ?? options.to ?? "";

    let startNum = this.parseJournalDayNumber(startRaw);
    let endNum = this.parseJournalDayNumber(endRaw);

    if (startNum !== null && endNum !== null && startNum > endNum) {
      const tmp = startNum;
      startNum = endNum;
      endNum = tmp;
    }

    const entries = Object.entries(this.journals || {})
      .map(([key, content], idx) => {
        const parsedDay = this.parseJournalDayNumber(key);
        return {
          key,
          content: String(content ?? ""),
          dayNum: parsedDay !== null ? parsedDay : idx + 1,
          order: idx
        };
      })
      .filter((item) => {
        if (startNum !== null && item.dayNum < startNum) return false;
        if (endNum !== null && item.dayNum > endNum) return false;
        return true;
      })
      .sort((a, b) => (a.dayNum !== b.dayNum ? a.dayNum - b.dayNum : a.order - b.order));

    return {
      entries,
      startNum,
      endNum
    };
  },

  exportJournalRange(options = {}) {
    const { entries, startNum, endNum } = this.getFilteredJournals(options);
    if (!entries.length) {
      this.setLog("해당 기간의 여정 기록이 없어");
      return false;
    }

    const rangeTag =
      startNum !== null || endNum !== null
        ? (startNum ?? "처음") + "일차_부터_" + (endNum ?? "끝") + "일차_까지"
        : "전체_여정";

    const header = [
      "여정 일지 모음",
      "기록 기간: " + (startNum ?? "첫날") + "일차 ~ " + (endNum ?? "마지막 날") + "일차",
      "모은 기록: " + entries.length + "편",
      "========================================"
    ].join("\n");

    const body = entries
      .map((item) => "[" + item.key + "]\n" + item.content)
      .join("\n\n----------------------------------------\n\n");

    this.downloadFile(
      "여정일지-" + rangeTag + ".txt",
      "text/plain;charset=utf-8",
      header + "\n\n" + body
    );
    this.setLog("여정 일지 문서 저장 완료 (" + entries.length + "편)");
    return true;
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
      const mergedGoals = { ...base.statGoals, ...(parsed.statGoals || {}) };
      const extraCustomQuests = Array.isArray(parsed.extraCustomQuests) ? parsed.extraCustomQuests : [];

      this.state = {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) },
        weeklyStatDelta: { ...base.weeklyStatDelta, ...(parsed.weeklyStatDelta || {}) },
        monthlyStatDelta: { ...base.monthlyStatDelta, ...(parsed.monthlyStatDelta || {}) },
        statGoals: mergedGoals,
        extraCustomQuests,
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
            : base.world.weeklySnapshots,
          monthlySnapshots: Array.isArray(parsed.world && parsed.world.monthlySnapshots)
            ? parsed.world.monthlySnapshots
            : base.world.monthlySnapshots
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
        bossStreak: Number(parsed.bossStreak || 0),
        bestBossStreak: Math.max(
          Number(parsed.bestBossStreak || 0),
          Number(parsed.bossStreak || 0)
        ),
        pet: { ...base.pet, ...(parsed.pet || {}) },
        quests: Array.isArray(parsed.quests) && parsed.quests.length
          ? parsed.quests
          : buildQuestsFromGoals(mergedGoals, extraCustomQuests),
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
        this.setLog("불러올 수 없는 기록 형식이야");
        return false;
      }
      const base = createInitialState();
      const mergedGoals = { ...base.statGoals, ...(parsed.statGoals || {}) };
      const extraCustomQuests = Array.isArray(parsed.extraCustomQuests) ? parsed.extraCustomQuests : [];

      this.state = {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...parsed.stats },
        weeklyStatDelta: { ...base.weeklyStatDelta, ...(parsed.weeklyStatDelta || {}) },
        monthlyStatDelta: { ...base.monthlyStatDelta, ...(parsed.monthlyStatDelta || {}) },
        statGoals: mergedGoals,
        extraCustomQuests,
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
            : base.world.weeklySnapshots,
          monthlySnapshots: Array.isArray(parsed.world && parsed.world.monthlySnapshots)
            ? parsed.world.monthlySnapshots
            : base.world.monthlySnapshots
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
        bossStreak: Number(parsed.bossStreak || 0),
        bestBossStreak: Math.max(
          Number(parsed.bestBossStreak || 0),
          Number(parsed.bossStreak || 0)
        ),
        pet: { ...base.pet, ...(parsed.pet || {}) },
        quests: Array.isArray(parsed.quests) && parsed.quests.length
          ? parsed.quests
          : buildQuestsFromGoals(mergedGoals, extraCustomQuests),
        farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 6 ? parsed.farmPlots : base.farmPlots,
        resourceNodes: Array.isArray(parsed.resourceNodes) ? parsed.resourceNodes : [],
        completionHistory: Array.isArray(parsed.completionHistory) ? parsed.completionHistory : []
      };
      this.syncMaxEnergyWithBuild();
      this.setLog(this.state.dayCount + "일차 · " + this.state.level + "단계 기록 복원 완료");
      return true;
    } catch (e) {
      this.setLog("기록 파일을 읽지 못했어");
      return false;
    }
  },

  resetAll() {
    localStorage.removeItem(GAME_SAVE_KEY);
    this.state = createInitialState();
    this.setLog("처음부터 다시 시작 준비 완료");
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
      "여정기록-보관함.json",
      "application/json;charset=utf-8",
      JSON.stringify(this.state, null, 2)
    );
    this.setLog("여정 보관 파일 내보내기 완료");
  },

  exportTxtJournal(options = null) {
    if (options && (options.start || options.end || options.startDay || options.endDay)) {
      return this.exportJournalRange(options);
    }
    const entries = Object.entries(this.journals || {});
    const body = entries.length
      ? entries.map(([day, txt]) => "[" + day + "]\n" + txt).join("\n\n")
      : "[" + this.state.dayCount + "일차]\n" + this.state.log;
    this.downloadFile("여정일지-전체.txt", "text/plain;charset=utf-8", body);
    this.setLog("여정 일지 문서 저장 완료");
    return true;
  }
};

window.GameEngine = GameEngine;
