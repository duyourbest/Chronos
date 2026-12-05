(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const hudMap = document.getElementById("hud-map");
  const hudLv = document.getElementById("hud-lv");
  const hudEnergy = document.getElementById("hud-energy");
  const hudCoin = document.getElementById("hud-coin");
  const hudRule = document.getElementById("hud-rule");
  const hudBoss = document.getElementById("hud-boss");
  const hudStats = document.getElementById("hud-stats");
  const hudDrops = document.getElementById("hud-drops");
  const questListEl = document.getElementById("quest-list");
  const logStrip = document.getElementById("log-strip");
  const fileInput = document.getElementById("file-import-json");

  function renderQuests() {
    if (!questListEl) return;
    const s = GameEngine.state;
    const weakKey = FormulaCore.getWeakestStatKey(s.stats);
    questListEl.innerHTML = "";

    s.quests.forEach((q) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "quest-item" +
        (q.id === s.selectedQuestId ? " is-selected" : "") +
        (q.done ? " is-done" : "");
      const weakMark = q.stat === weakKey ? " [약점]" : "";
      const doneMark = q.done ? " ✔완료" : "";
      btn.textContent =
        (q.id === s.selectedQuestId ? "▶ " : "") +
        "[" +
        STAT_LABELS[q.stat] +
        weakMark +
        "] " +
        q.title +
        doneMark;
      btn.addEventListener("click", () => {
        GameEngine.selectQuest(q.id);
        sync();
      });
      questListEl.appendChild(btn);
    });
  }

  function renderHud() {
    const s = GameEngine.state;
    const m = GameEngine.getCurrentMap();
    const condSpec = FormulaCore.getConditionSpec(s.condition);
    const reqXp = FormulaCore.requiredXpForLevel(s.level);
    const weakKey = FormulaCore.getWeakestStatKey(s.stats);
    const aura = FormulaCore.getAuraGrade(s.stats);

    if (hudMap) hudMap.textContent = "D" + s.dayCount + " · " + m.id + "/12 " + m.name;
    if (hudLv) hudLv.textContent = "Lv." + s.level + " (" + s.xp + "/" + reqXp + " XP)";
    if (hudEnergy) hudEnergy.textContent = "EN " + s.energy + "/" + s.maxEnergy;
    if (hudCoin) hudCoin.textContent = s.coins + "C (" + s.dailyCoinsEarned + "/12)";
    if (hudRule) {
      hudRule.textContent =
        "하루 인정: " +
        condSpec.label +
        " " +
        condSpec.minQuestsForDay +
        "개 (오늘 " +
        s.dailyDoneCount +
        "개) · 오라[" +
        aura +
        "] · 약점:" +
        STAT_LABELS[weakKey];
    }

    if (hudBoss) {
      hudBoss.textContent =
        s.boss.name +
        " · HP " +
        s.boss.hp +
        "/" +
        s.boss.maxHp +
        " · 패턴 " +
        s.boss.phase +
        "단계 (약점 스탯 1.5배)";
    }

    if (hudStats) {
      hudStats.textContent = STAT_KEYS.map((k) => {
        const val = s.stats[k];
        const appStage = FormulaCore.getAppearanceStage(val);
        const tag = k === weakKey ? "★" : "";
        return STAT_LABELS[k] + tag + " " + val.toFixed(2) + "(외형" + appStage + ")";
      }).join(" | ");
    }

    if (hudDrops) {
      const dropEntries = Object.entries(s.drops);
      const dropText = dropEntries.length
        ? dropEntries.map(([k, v]) => k + "x" + v).join(", ")
        : "없음";
      hudDrops.textContent =
        "드롭(" + s.dailyDropsEarned + "/5): " + dropText + " | 도감: " + s.codex.length + "종";
    }

    if (logStrip) logStrip.textContent = s.log;

    ["good", "normal", "hard"].forEach((c) => {
      const btn = document.getElementById("cond-" + c);
      if (btn) btn.classList.toggle("is-active", s.condition === c);
    });

    renderQuests();
  }

  function renderCanvas() {
    if (!ctx || !canvas) return;
    const s = GameEngine.state;
    const m = GameEngine.getCurrentMap();
    const cols = 15;
    const rows = 10;
    const tileW = canvas.width / cols;
    const tileH = canvas.height / rows;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? m.themeColor : "#19221d";
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    // 주간 보스 표시(우측 상단 구역)
    const bossX = 11 * tileW;
    const bossY = 2 * tileH;
    const hpRatio = Math.max(0, s.boss.hp / s.boss.maxHp);
    ctx.fillStyle = s.hitFlashTimer > 0 ? "#ffd54f" : "#8e3535";
    ctx.fillRect(bossX, bossY, tileW + 8, tileH + 8);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(bossX, bossY, tileW + 8, tileH + 8);

    ctx.fillStyle = "#222730";
    ctx.fillRect(bossX - 18, bossY - 12, 76, 7);
    ctx.fillStyle = "#e55353";
    ctx.fillRect(bossX - 18, bossY - 12, Math.round(76 * hpRatio), 7);
    ctx.fillStyle = "#f4f2ea";
    ctx.font = "bold 9px monospace";
    ctx.fillText("BOSS P" + s.boss.phase, bossX - 14, bossY - 15);

    // 플레이어(스탯 3단계 시각 변화 반영)
    const px = s.x * tileW;
    const py = s.y * tileH;
    const avgStat =
      STAT_KEYS.reduce((acc, k) => acc + Number(s.stats[k] || 0), 0) / STAT_KEYS.length;
    const heroStage = FormulaCore.getAppearanceStage(avgStat);
    const heroColors = ["#5d738a", "#4f86c6", "#4aa382", "#d4af37", "#e06c9f"];

    if (heroStage >= 1) {
      ctx.strokeStyle = heroColors[heroStage];
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 2, py - 2, tileW + 4, tileH + 4);
    }
    AssetRegistry.drawSlot(
      ctx,
      "hero",
      px,
      py,
      tileW,
      tileH,
      heroColors[heroStage] || "#4f86c6",
      "L" + s.level + "/S" + heroStage
    );

    // 4족 보행 펫
    const petX = Math.max(0, (s.x - 1)) * tileW;
    const petY = py + 4;
    AssetRegistry.drawSlot(
      ctx,
      "pets",
      petX,
      petY,
      tileW,
      tileH - 4,
      s.pet.stage >= 3 ? "#d4af37" : "#90caf9",
      "4LEG S" + s.pet.stage
    );

    if (s.hitFlashTimer > 0) {
      s.hitFlashTimer -= 1;
    }
  }

  function sync() {
    renderHud();
    renderCanvas();
  }

  function bindClick(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", () => {
      fn();
      sync();
    });
  }

  bindClick("btn-save", () => {
    GameEngine.saveToStorage();
    GameEngine.setLog("로컬 저장 완료");
  });
  bindClick("btn-export-json", () => GameEngine.exportJson());
  bindClick("btn-import-json", () => {
    if (fileInput) fileInput.click();
  });
  if (fileInput) {
    fileInput.addEventListener("change", (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        GameEngine.importFromJsonText(String(reader.result || ""));
        fileInput.value = "";
        sync();
      };
      reader.readAsText(file, "utf-8");
    });
  }
  bindClick("btn-export-txt", () => GameEngine.exportTxtJournal());
  bindClick("btn-reset", () => GameEngine.resetAll());

  bindClick("cond-good", () => GameEngine.setCondition("good"));
  bindClick("cond-normal", () => GameEngine.setCondition("normal"));
  bindClick("cond-hard", () => GameEngine.setCondition("hard"));

  bindClick("btn-do-quest", () => GameEngine.completeSelectedQuest(false));
  bindClick("btn-elite-quest", () => GameEngine.completeSelectedQuest(true));
  bindClick("btn-undo-quest", () => GameEngine.undoLastQuest());
  bindClick("btn-new-day", () => GameEngine.nextDay());

  bindClick("pet-cycle", () => GameEngine.cyclePet());
  bindClick("pet-evolve", () => GameEngine.evolvePet());

  bindClick("move-up", () => GameEngine.move(0, -1));
  bindClick("move-down", () => GameEngine.move(0, 1));
  bindClick("move-left", () => GameEngine.move(-1, 0));
  bindClick("move-right", () => GameEngine.move(1, 0));

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") GameEngine.move(0, -1);
    else if (e.key === "ArrowDown" || e.key === "s") GameEngine.move(0, 1);
    else if (e.key === "ArrowLeft" || e.key === "a") GameEngine.move(-1, 0);
    else if (e.key === "ArrowRight" || e.key === "d") GameEngine.move(1, 0);
    else return;
    sync();
  });

  GameEngine.init();
  sync();
})();
