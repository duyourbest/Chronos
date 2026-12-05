const SAVE_KEY = "chronos_workshop_save_v1";

function createInitialState() {
  return {
    mapId: 1,
    x: 4,
    y: 3,
    hp: 100,
    maxHp: 100,
    gold: 0,
    condition: "normal",
    weakStat: "routine",
    beauty5: { skin: 5, hair: 5, posture: 5, style: 5, care: 5 },
    quests: { daily: 0, weekly: 0, monthly: 0 },
    pet: {
      breedId: "ragdoll_blue_bicolor",
      stage: 1,
      exp: 0,
      quadruped: true,
      vibe: "cute"
    },
    cropsByMap: {},
    monsterHpByMap: {},
    inventory: { crops: {}, fish: {}, drops: {} },
    log: "READY"
  };
}

const GameEngine = {
  state: createInitialState(),

  init() {
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.loadAll) {
      AssetRegistry.loadAll();
    }
    this.loadFromStorage();
    this.ensureMapEntities(this.getCurrentMap());
    return this.state;
  },

  getCurrentMap() {
    return getMapById(this.state.mapId);
  },

  ensureMapEntities(mapObj) {
    if (!this.state.cropsByMap[mapObj.id]) {
      this.state.cropsByMap[mapObj.id] = {
        planted: false,
        growth: 0,
        harvestedCount: 0
      };
    }
    if (typeof this.state.monsterHpByMap[mapObj.id] !== "number") {
      this.state.monsterHpByMap[mapObj.id] = mapObj.monster.maxHp;
    }
  },

  setLog(msg) {
    this.state.log = msg;
    this.saveToStorage();
  },

  setCondition(cond) {
    this.state.condition = cond;
    this.setLog("COND:" + cond.toUpperCase());
  },

  completeQuest(type) {
    if (!["daily", "weekly", "monthly"].includes(type)) return;
    this.state.quests[type] = (this.state.quests[type] || 0) + 1;
    const gain = FormulaCore.computePetEvolutionGain(this.state);
    const expAdd = Math.max(2, Math.round(gain * 0.25));
    this.state.pet.exp += expAdd;
    this.setLog("QUEST+" + type.toUpperCase() + " EXP+" + expAdd);
  },

  move(dx, dy) {
    const cols = 15;
    const rows = 10;
    const nx = this.state.x + dx;
    const ny = this.state.y + dy;
    const mapObj = this.getCurrentMap();
    this.ensureMapEntities(mapObj);

    if (nx >= cols && mapObj.nextId) {
      this.state.mapId = mapObj.nextId;
      this.state.x = 0;
      this.state.y = Math.max(0, Math.min(rows - 1, ny));
      const nextMap = this.getCurrentMap();
      this.ensureMapEntities(nextMap);
      this.setLog("MAP " + nextMap.id + "/12 " + nextMap.name);
      return;
    }

    if (nx < 0 && mapObj.prevId) {
      this.state.mapId = mapObj.prevId;
      this.state.x = cols - 1;
      this.state.y = Math.max(0, Math.min(rows - 1, ny));
      const prevMap = this.getCurrentMap();
      this.ensureMapEntities(prevMap);
      this.setLog("MAP " + prevMap.id + "/12 " + prevMap.name);
      return;
    }

    this.state.x = Math.max(0, Math.min(cols - 1, nx));
    this.state.y = Math.max(0, Math.min(rows - 1, ny));
    this.setLog("POS " + this.state.x + "," + this.state.y);
  },

  doFarm() {
    const mapObj = this.getCurrentMap();
    this.ensureMapEntities(mapObj);
    const cropSlot = this.state.cropsByMap[mapObj.id];
    const step = FormulaCore.computeCropGrowthStep(mapObj, this.state);

    if (!cropSlot.planted) {
      cropSlot.planted = true;
      cropSlot.growth = Math.min(1, step * 0.5);
      this.setLog("PLANT " + mapObj.crop.name + " " + Math.round(cropSlot.growth * 100) + "%");
      return;
    }

    cropSlot.growth = Number((cropSlot.growth + step).toFixed(2));
    if (cropSlot.growth >= 1) {
      cropSlot.planted = false;
      cropSlot.growth = 0;
      cropSlot.harvestedCount += 1;
      this.state.gold += mapObj.crop.sellGold;
      this.state.inventory.crops[mapObj.crop.name] =
        (this.state.inventory.crops[mapObj.crop.name] || 0) + 1;
      this.setLog("HARVEST " + mapObj.crop.name + " +" + mapObj.crop.sellGold + "G");
      return;
    }

    this.setLog("GROW " + mapObj.crop.name + " " + Math.min(100, Math.round(cropSlot.growth * 100)) + "%");
  },

  doFish() {
    const mapObj = this.getCurrentMap();
    const luck = FormulaCore.computeFishingLuck(this.state);
    const pool = mapObj.fishPool;
    const roll = Math.random() * 100 + luck * 0.35;
    const caught = roll >= 55 && pool.length > 1 ? pool[pool.length - 1] : pool[0];

    this.state.gold += caught.gold;
    this.state.inventory.fish[caught.name] =
      (this.state.inventory.fish[caught.name] || 0) + 1;
    this.setLog("FISH " + caught.name + " +" + caught.gold + "G (LUCK " + luck + ")");
  },

  doBattle() {
    const mapObj = this.getCurrentMap();
    this.ensureMapEntities(mapObj);
    const mon = mapObj.monster;
    let curHp = this.state.monsterHpByMap[mapObj.id];
    const petBonus = this.state.pet.stage * 4;
    const playerDmg = 14 + petBonus;
    curHp -= playerDmg;

    if (curHp <= 0) {
      this.state.monsterHpByMap[mapObj.id] = mon.maxHp;
      const drop = mon.drops[Math.floor(Math.random() * mon.drops.length)];
      const rewardGold = 20 + mapObj.id * 10;
      this.state.gold += rewardGold;
      this.state.inventory.drops[drop] = (this.state.inventory.drops[drop] || 0) + 1;
      this.state.pet.exp += FormulaCore.computePetEvolutionGain(this.state);
      this.setLog("DEFEAT " + mon.name + " +" + rewardGold + "G [" + drop + "]");
      return;
    }

    this.state.monsterHpByMap[mapObj.id] = curHp;
    const monAtk = FormulaCore.computeMonsterAttack(mapObj, this.state);
    this.state.hp = Math.max(10, this.state.hp - Math.max(1, Math.round(monAtk * 0.25)));
    this.setLog("HIT " + mon.name + " -" + playerDmg + " (HP " + curHp + "/" + mon.maxHp + ")");
  },

  cyclePet() {
    const idx = PET_BREEDS.findIndex((p) => p.id === this.state.pet.breedId);
    const next = PET_BREEDS[(idx + 1) % PET_BREEDS.length];
    this.state.pet.breedId = next.id;
    this.setLog("PET " + next.name + " S" + this.state.pet.stage);
  },

  evolvePet() {
    const res = PetCore.evolve(this.state.pet);
    if (!res.evolved) {
      const nextInfo = PetCore.getStageInfo(Math.min(4, this.state.pet.stage + 1));
      this.setLog("NEED EXP " + this.state.pet.exp + "/" + nextInfo.reqExp);
      return;
    }
    this.state.pet = res.pet;
    const breed = PetCore.getBreed(this.state.pet.breedId);
    this.setLog("EVOLVE " + breed.name + " -> S" + this.state.pet.stage);
  },

  saveToStorage() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // ignore storage quota errors
    }
  },

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.state = { ...createInitialState(), ...parsed };
    } catch (e) {
      this.state = createInitialState();
    }
  },

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.state = createInitialState();
    this.ensureMapEntities(this.getCurrentMap());
    this.setLog("RESET DONE");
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
      "chronos-save.json",
      "application/json;charset=utf-8",
      JSON.stringify(this.state, null, 2)
    );
    this.setLog("EXPORT JSON");
  },

  exportTxtJournal() {
    const m = this.getCurrentMap();
    const b = PetCore.getBreed(this.state.pet.breedId);
    const f = FormulaCore.summarize(m, this.state);
    const lines = [
      "CHRONOS WORKSHOP JOURNAL",
      "MAP: " + m.id + "/12 " + m.name,
      "GOLD: " + this.state.gold + "G | HP: " + this.state.hp,
      "CONDITION: " + this.state.condition,
      "QUESTS: D=" + this.state.quests.daily + " W=" + this.state.quests.weekly + " M=" + this.state.quests.monthly,
      "PET: " + b.name + " (Stage " + this.state.pet.stage + ", EXP " + this.state.pet.exp + ")",
      "FORMULAS: ATK=" + f.atk + " LUCK=" + f.luck + " CROP=" + f.cropStep + " PET_GAIN=" + f.petGain,
      "LAST_LOG: " + this.state.log
    ];
    this.downloadFile("chronos-journal.txt", "text/plain;charset=utf-8", lines.join("\n"));
    this.setLog("EXPORT TXT");
  }
};
