const SAVE_KEY = "chronos_life_rpg_v1_1";
const DAILY_COIN_CAP = 12;
const DAILY_DROP_CAP = 5;

function createDefaultQuests() {
  return [
    {
      id: "q_health_1",
      title: "근력·유산소 20분",
      stat: "health",
      difficulty: "normal",
      baseXp: 10,
      coinReward: 1,
      bossDmg: 12,
      done: false
    },
    {
      id: "q_beauty_1",
      title: "피부·자세·정돈 루틴",
      stat: "beauty",
      difficulty: "easy",
      baseXp: 10,
      coinReward: 1,
      bossDmg: 10,
      done: false
    },
    {
      id: "q_intellect_1",
      title: "독서·영어·기록 25분",
      stat: "intellect",
      difficulty: "normal",
      baseXp: 10,
      coinReward: 1,
      bossDmg: 13,
      done: false
    },
    {
      id: "q_career_1",
      title: "핵심 업무·포트폴리오 1블록",
      stat: "career",
      difficulty: "hard",
      baseXp: 12,
      coinReward: 2,
      bossDmg: 16,
      done: false
    },
    {
      id: "q_mental_1",
      title: "수면·명상·집중 리셋",
      stat: "mental",
      difficulty: "easy",
      baseXp: 10,
      coinReward: 1,
      bossDmg: 11,
      done: false
    }
  ];
}

function createInitialState() {
  const condSpec = FormulaCore.getConditionSpec("normal");
  return {
    version: "1.1",
    dayCount: 1,
    mapId: 1,
    x: 4,
    y: 4,
    level: 1,
    xp: 0,
    coins: 0,
    condition: "normal",
    energy: condSpec.maxEnergy,
    maxEnergy: condSpec.maxEnergy,
    dailyDoneCount: 0,
    dailyCoinsEarned: 0,
    dailyDropsEarned: 0,
    stats: {
      health: 2.0,
      beauty: 2.0,
      intellect: 2.0,
      career: 2.0,
      wealth: 2.0,
      mental: 2.0
    },
    quests: createDefaultQuests(),
    selectedQuestId: "q_health_1",
    completionHistory: [],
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
      quadruped: true,
      vibe: "cute"
    },
    drops: {},
    codex: [],
    hitFlashTimer: 0,
    log: "v1.1 READY — 오늘의 출정 퀘스트를 고르세요"
  };
}

const GameEngine = {
  state: createInitialState(),

  init() {
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.loadAll) {
      AssetRegistry.loadAll();
    }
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
    const found = this.state.quests.find((q) => q.id === questId);
    if (!found) return;
    this.state.selectedQuestId = found.id;
    this.setLog("출정 선택: [" + STAT_LABELS[found.stat] + "] " + found.title);
  },

  setCondition(cond) {
    const spec = FormulaCore.getConditionSpec(cond);
    const s = this.state;
    s.condition = cond;
    s.maxEnergy = spec.maxEnergy;
    s.energy = Math.min(s.energy, spec.maxEnergy);
    if (s.dayCount === 1 && s.dailyDoneCount === 0) {
      s.energy = spec.maxEnergy;
    }
    this.setLog("컨디션 [" + spec.label + "] · 최대 에너지 " + spec.maxEnergy);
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

  rollDrop(quest, isElite) {
    const s = this.state;
    if (s.dailyDropsEarned >= DAILY_DROP_CAP) return null;
    const condSpec = FormulaCore.getConditionSpec(s.condition);
    const chance = (isElite ? 0.9 : 0.45) + condSpec.dropBonus;
    if (Math.random() > Math.min(0.95, chance)) return null;

    const pool = [
      { id: "herb_dew", name: "이슬 허브", stat: "beauty" },
      { id: "ore_quartz", name: "석영 광석", stat: "health" },
      { id: "scroll_rune", name: "고서 조각", stat: "intellect" },
      { id: "timber_oak", name: "공방 목재", stat: "career" },
      { id: "gold_flake", name: "황금 조각", stat: "wealth" },
      { id: "drop_calm", name: "호수 진주", stat: "mental" }
    ];
    const picked = pool.find((p) => p.stat === quest.stat) || pool[0];
    s.drops[picked.name] = (s.drops[picked.name] || 0) + 1;
    s.dailyDropsEarned += 1;
    if (!s.codex.includes(picked.name)) {
      s.codex.push(picked.name);
    }
    return picked.name;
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
      this.setLog("에너지가 부족합니다 (필요 EN " + energyCost + ", 보유 EN " + s.energy + ")");
      return;
    }

    const prevSnapshot = {
      questId: quest.id,
      xp: s.xp,
      level: s.level,
      coins: s.coins,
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
      codex: [...s.codex]
    };

    s.energy -= energyCost;
    quest.done = true;
    s.dailyDoneCount += 1;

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

    s.pet.exp += isElite ? 18 : 10;
    s.hitFlashTimer = 6;

    const droppedName = this.rollDrop(quest, isElite);
    prevSnapshot.droppedName = droppedName;
    s.completionHistory.push(prevSnapshot);

    const tags = [];
    if (xpInfo.isWeak) tags.push("약점XP+20%");
    if (bossInfo.isWeak) tags.push("약점보스1.5x");
    if (droppedName) tags.push("획득:" + droppedName);

    let msg =
      (isElite ? "[정예] " : "") +
      quest.title +
      " 처치! +" +
      xpInfo.xp +
      "XP +" +
      allowedCoin +
      "C 보스-" +
      bossInfo.dmg;
    if (tags.length) msg += " (" + tags.join(", ") + ")";
    if (s.boss.hp === 0) {
      msg += " · 주간 보스 격파!";
    }
    this.setLog(msg);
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

    this.setLog("완료 취소 완료: " + (quest ? quest.title : snap.questId) + " 원복됨");
  },

  nextDay() {
    const s = this.state;
    const spec = FormulaCore.getConditionSpec(s.condition);
    const achieved = s.dailyDoneCount >= spec.minQuestsForDay;
    const restBonus = s.energy > 0 ? s.energy * 2 : 0;
    if (restBonus > 0) {
      this.applyXpGain(restBonus);
    }

    s.dayCount += 1;
    s.energy = spec.maxEnergy;
    s.dailyDoneCount = 0;
    s.dailyCoinsEarned = 0;
    s.dailyDropsEarned = 0;
    s.quests = createDefaultQuests();
    s.selectedQuestId = s.quests[0].id;

    if (s.boss.hp === 0) {
      s.boss.hp = s.boss.maxHp;
      s.boss.phase = 1;
    }

    this.setLog(
      "Day " +
        s.dayCount +
        " 시작 (" +
        (achieved ? "하루 인정 달성" : "기록만 남김·패널티 없음") +
        (restBonus > 0 ? ", 잔여EN 휴식XP+" + restBonus : "") +
        ")"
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
      const nextMap = this.getCurrentMap();
      this.setLog("맵 이동: " + nextMap.id + "/12 " + nextMap.name);
      return;
    }

    if (nx < 0 && mapObj.prevId) {
      s.mapId = mapObj.prevId;
      s.x = cols - 1;
      s.y = Math.max(0, Math.min(rows - 1, ny));
      const prevMap = this.getCurrentMap();
      this.setLog("맵 이동: " + prevMap.id + "/12 " + prevMap.name);
      return;
    }

    s.x = Math.max(0, Math.min(cols - 1, nx));
    s.y = Math.max(0, Math.min(rows - 1, ny));
  },

  cyclePet() {
    const idx = PET_BREEDS.findIndex((p) => p.id === this.state.pet.breedId);
    const next = PET_BREEDS[(idx + 1) % PET_BREEDS.length];
    this.state.pet.breedId = next.id;
    this.setLog("펫 교체: " + next.name + " (" + next.stage + "단계)");
  },

  evolvePet() {
    const res = PetCore.evolve(this.state.pet);
    if (!res.evolved) {
      const nextInfo = PetCore.getStageInfo(Math.min(4, this.state.pet.stage + 1));
      this.setLog("펫 경험치 부족: " + this.state.pet.exp + "/" + nextInfo.reqExp);
      return;
    }
    this.state.pet = res.pet;
    const breed = PetCore.getBreed(this.state.pet.breedId);
    this.setLog("펫 진화! " + breed.name + " -> " + this.state.pet.stage + "단계");
  },

  setLog(msg) {
    this.state.log = msg;
    this.saveToStorage();
  },

  saveToStorage() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // ignore storage errors
    }
  },

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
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
        this.setLog("JSON 복원 실패: 유효한 세이브 데이터가 아닙니다.");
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
        completionHistory: Array.isArray(parsed.completionHistory) ? parsed.completionHistory : []
      };
      this.setLog("JSON 세이브 복원 완료 (Day " + this.state.dayCount + ", Lv." + this.state.level + ")");
      return true;
    } catch (e) {
      this.setLog("JSON 파싱 오류: 파일 형식을 확인하세요.");
      return false;
    }
  },

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.state = createInitialState();
    this.setLog("초기화 완료 (v1.1 기본 상태)");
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
      "life-rpg-v1.1-backup.json",
      "application/json;charset=utf-8",
      JSON.stringify(this.state, null, 2)
    );
    this.setLog("JSON 백업 파일 내보내기 완료");
  },

  exportTxtJournal() {
    const s = this.state;
    const m = this.getCurrentMap();
    const weakKey = FormulaCore.getWeakestStatKey(s.stats);
    const lines = [
      "LIFE RPG v1.1 SNAPSHOT / JOURNAL",
      "DAY: " + s.dayCount + " | LV: " + s.level + " (XP " + s.xp + ") | COINS: " + s.coins,
      "CONDITION: " + s.condition + " | ENERGY: " + s.energy + "/" + s.maxEnergy,
      "WEAKEST STAT: " + STAT_LABELS[weakKey] + " (+20% XP / 1.5x BOSS DMG)",
      "STATS: " + STAT_KEYS.map((k) => STAT_LABELS[k] + " " + s.stats[k]).join(", "),
      "BOSS: " + s.boss.name + " HP " + s.boss.hp + "/" + s.boss.maxHp + " (Phase " + s.boss.phase + ")",
      "MAP: " + m.id + "/12 " + m.name,
      "CODEX: " + (s.codex.length ? s.codex.join(", ") : "없음"),
      "LAST LOG: " + s.log
    ];
    this.downloadFile("life-rpg-day" + s.dayCount + ".txt", "text/plain;charset=utf-8", lines.join("\n"));
    this.setLog("TXT 요약 일지 내보내기 완료");
  }
};
