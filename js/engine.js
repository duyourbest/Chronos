const GAME_SAVE_KEY = "chronos_life_rpg_v2_save";
const JOURNAL_SAVE_KEY = "chronos_life_rpg_v2_journal";
const DAILY_COIN_CAP = 12;
const DAILY_DROP_CAP = 5;
const DAILY_NODE_CAP = 6;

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
    version: "2.0",
    dayCount: 1,
    streakDays: 0,
    restCoupons: 1,
    mapId: 1,
    x: 4,
    y: 4,
    level: 1,
    xp: 0,
    coins: 0,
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
      stage: 1,
      exp: 0,
      affection: 50,
      hunger: 70,
      quadruped: true,
      vibe: "cute"
    },
    drops: {},
    codex: [],
    hitFlashTimer: 0,
    log: "v2.0 READY — 오늘 출정 퀘스트를 고르고 하루를 시작하세요"
  };
}

const GameEngine = {
  state: createInitialState(),
  journals: {},

  init() {
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.loadAll) {
      AssetRegistry.loadAll();
    }
    this.loadJournals();
    this.loadFromStorage();
    return this.state;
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
      this.setLog("출정 선택 완료");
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
    s.maxEnergy = spec.maxEnergy;
    s.energy = Math.min(Math.max(s.energy, 0), spec.maxEnergy);
    if (s.dayCount === 1 && s.dailyDoneCount === 0) {
      s.energy = spec.maxEnergy;
    }
    this.setLog("컨디션 [" + spec.label + "] · 에너지 상한 " + spec.maxEnergy);
  },

  applyXpGain(amount) {
    const s = this.state;
    s.xp += Math.max(0, amount);
    let req = FormulaCore.requiredXpForLevel(s.level);
    while (s.xp >= req) {
      s.xp -= req;
      s.level += 1;
      s.coins += 5;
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
    const chance = (isElite ? 0.9 : 0.45) + condSpec.dropBonus;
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

    const energyCost = isElite ? 2 : 1;
    if (s.energy < energyCost) {
      this.setLog("에너지 부족 (필요 EN " + energyCost + ", 현재 EN " + s.energy + ")");
      return;
    }

    const prevSnapshot = {
      questId: quest.id,
      xp: s.xp,
      level: s.level,
      coins: s.coins,
      waterCans: s.waterCans,
      energy: s.energy,
      dailyDoneCount: s.dailyDoneCount,
      dailyCoinsEarned: s.dailyCoinsEarned,
      dailyDropsEarned: s.dailyDropsEarned,
      statKey: quest.stat,
      prevStatVal: s.stats[quest.stat],
      bossHp: s.boss.hp,
      bossPhase: s.boss.phase,
      petExp: s.pet.exp,
      drops: JSON.parse(JSON.stringify(s.drops)),
      codex: [...s.codex],
      nodesCount: s.resourceNodes.length
    };

    s.energy -= energyCost;
    quest.done = true;
    s.dailyDoneCount += 1;
    s.waterCans += 1;

    const xpInfo = FormulaCore.computeQuestXp(quest, s.stats, s.condition, isElite);
    this.applyXpGain(xpInfo.xp);

    const rawCoin = (quest.coinReward || 1) * (isElite ? 2 : 1);
    const allowedCoin = Math.max(0, Math.min(rawCoin, DAILY_COIN_CAP - s.dailyCoinsEarned));
    s.coins += allowedCoin;
    s.dailyCoinsEarned += allowedCoin;

    const statGain = FormulaCore.computeStatGain(s.stats[quest.stat], isElite ? 0.45 : 0.25);
    s.stats[quest.stat] = Number(Math.min(10, s.stats[quest.stat] + statGain).toFixed(2));

    const bossInfo = FormulaCore.computeBossDamage(quest, s.stats, isElite);
    s.boss.hp = Math.max(0, s.boss.hp - bossInfo.dmg);
    this.updateBossPhase();

    this.spawnResourceNode(quest.stat);
    s.pet.exp += isElite ? 18 : 10;
    s.hitFlashTimer = 6;

    const droppedName = this.rollDrop(quest, isElite);
    prevSnapshot.droppedName = droppedName;
    s.completionHistory.push(prevSnapshot);

    const extras = ["물+1통", "노드생성"];
    if (xpInfo.isWeak) extras.push("약점XP+20%");
    if (bossInfo.isWeak) extras.push("약점보스1.5x");
    if (droppedName) extras.push("드롭:" + droppedName);

    this.setLog(quest.title + " 완료! +" + xpInfo.xp + "XP +" + allowedCoin + "C 보스-" + bossInfo.dmg + " [" + extras.join(" · ") + "]");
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

    s.xp = snap.xp;
    s.level = snap.level;
    s.coins = snap.coins;
    s.waterCans = snap.waterCans;
    s.energy = snap.energy;
    s.dailyDoneCount = snap.dailyDoneCount;
    s.dailyCoinsEarned = snap.dailyCoinsEarned;
    s.dailyDropsEarned = snap.dailyDropsEarned;
    s.stats[snap.statKey] = snap.prevStatVal;
    s.boss.hp = snap.bossHp;
    s.boss.phase = snap.bossPhase;
    s.pet.exp = snap.petExp;
    s.drops = snap.drops;
    s.codex = snap.codex;
    if (s.resourceNodes.length > snap.nodesCount) {
      s.resourceNodes.length = snap.nodesCount;
    }

    this.setLog("완료 취소 및 원복 완료: " + (quest ? quest.title : snap.questId));
  },

  growFiveStatsBalanced() {
    const s = this.state;
    const targets = ["health", "beauty", "intellect", "career", "mental"];
    targets.forEach((key) => {
      const gain = FormulaCore.computeStatGain(s.stats[key], 0.25);
      s.stats[key] = Number(Math.min(10, s.stats[key] + gain).toFixed(2));
    });
    this.setLog("5개 핵심 스탯 균형 성장 완료 (+체력·외모·지력·커리어·멘탈)");
  },

  plantOrWaterFarm() {
    const s = this.state;
    const mapObj = this.getCurrentMap();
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
        plot.daysGrown += 1;
        wateredCount += 1;
      }
    });

    if (plantedCount === 0 && wateredCount === 0) {
      this.setLog("물통이 부족하거나 오늘 이미 물주기를 마쳤습니다. (퀘스트 완료 시 물+1통)");
      return;
    }
    this.setLog("밭 작업: 씨앗 " + plantedCount + "칸 파종, 물주기 " + wateredCount + "칸 완료 (남은 물 " + s.waterCans + "통)");
  },

  harvestCrops() {
    const s = this.state;
    let harvested = 0;
    let earnedCoins = 0;

    s.farmPlots.forEach((plot) => {
      if (plot.cropName && plot.daysGrown >= plot.daysReq) {
        harvested += 1;
        const allowed = Math.max(0, Math.min(5, DAILY_COIN_CAP - s.dailyCoinsEarned));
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
    if (s.dailyNodesHarvested >= DAILY_NODE_CAP) {
      this.setLog("오늘 채집 상한(" + DAILY_NODE_CAP + "회)에 도달했습니다. 내일 다시 채집하세요.");
      return;
    }
    if (!s.resourceNodes.length) {
      this.setLog("수확할 자원 노드가 없습니다. 퀘스트를 처치하면 노드가 생깁니다.");
      return;
    }
    const node = s.resourceNodes.shift();
    s.dailyNodesHarvested += 1;
    s.resources[node.item] = (s.resources[node.item] || 0) + 1;
    this.setLog("[" + node.label + "] 채집 완료: " + node.item + " +1 (오늘 " + s.dailyNodesHarvested + "/" + DAILY_NODE_CAP + ")");
  },

  petPat() {
    const p = this.state.pet;
    p.affection = Math.min(100, (p.affection || 50) + 5);
    p.hunger = Math.min(100, (p.hunger || 70) + 4);
    p.exp += 5;
    const breed = PetCore.getBreed(p.breedId);
    this.setLog(breed.name + " (" + breed.personality + ") 교감! 호감도 " + p.affection + ", EXP+5");
  },

  cyclePet() {
    const idx = PET_BREEDS.findIndex((p) => p.id === this.state.pet.breedId);
    const next = PET_BREEDS[(idx + 1) % PET_BREEDS.length];
    this.state.pet.breedId = next.id;
    this.setLog("펫 교체: " + next.name + " (" + next.personality + ")");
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
    this.setLog("펫 진화! " + breed.name + " -> " + this.state.pet.stage + "단계");
  },

  nextDay() {
    const s = this.state;
    const spec = FormulaCore.getConditionSpec(s.condition);
    const met = s.dailyDoneCount >= spec.minQuestsForDay;

    if (met) {
      s.streakDays += 1;
    } else if (s.streakDays > 0 && s.restCoupons > 0) {
      s.restCoupons -= 1;
    } else {
      s.streakDays = 0;
    }

    const restBonusXp = s.energy > 0 ? s.energy * 2 : 0;
    if (restBonusXp > 0) {
      this.applyXpGain(restBonusXp);
    }

    s.farmPlots.forEach((plot) => {
      plot.wateredToday = false;
    });

    s.dayCount += 1;
    s.energy = spec.maxEnergy;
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
      "Day " + s.dayCount + " 시작 · 연속 " + s.streakDays + "일" +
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
      s.x = 0;
      s.y = Math.max(0, Math.min(rows - 1, ny));
      const nm = this.getCurrentMap();
      this.setLog("맵 이동: " + nm.id + "/12 " + nm.name);
      return;
    }
    if (nx < 0 && mapObj.prevId) {
      s.mapId = mapObj.prevId;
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
        boss: { ...base.boss, ...(parsed.boss || {}) },
        pet: { ...base.pet, ...(parsed.pet || {}) },
        quests: Array.isArray(parsed.quests) && parsed.quests.length ? parsed.quests : base.quests,
        farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 6 ? parsed.farmPlots : base.farmPlots,
        resourceNodes: Array.isArray(parsed.resourceNodes) ? parsed.resourceNodes : [],
        completionHistory: Array.isArray(parsed.completionHistory) ? parsed.completionHistory : []
      };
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
