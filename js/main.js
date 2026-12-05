(function () {
  if (typeof renderDiag === "function") {
    renderDiag("MAIN_RUN");
  }

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const hudMap = document.getElementById("hud-map");
  const hudHp = document.getElementById("hud-hp");
  const hudGold = document.getElementById("hud-gold");
  const hudFormula = document.getElementById("hud-formula");
  const logStrip = document.getElementById("log-strip");

  function renderHud() {
    const s = GameEngine.state;
    const m = GameEngine.getCurrentMap();
    const f = FormulaCore.summarize(m, s);
    const pet = PetCore.getBreed(s.pet.breedId);

    if (hudMap) hudMap.textContent = m.id + "/12 " + m.name;
    if (hudHp) hudHp.textContent = "HP " + s.hp;
    if (hudGold) hudGold.textContent = s.gold + "G";
    if (hudFormula) {
      hudFormula.textContent =
        "ATK " + f.atk +
        " | LUCK " + f.luck +
        " | CROP +" + f.cropStep +
        " | PET S" + s.pet.stage + " (" + pet.name + " EXP " + s.pet.exp + ")";
    }
    if (logStrip) logStrip.textContent = s.log;

    ["good", "normal", "hard"].forEach((c) => {
      const btn = document.getElementById("cond-" + c);
      if (btn) btn.classList.toggle("is-active", s.condition === c);
    });
  }

  function renderCanvas() {
    if (!ctx || !canvas) return;
    const cols = 15;
    const rows = 10;
    const tileW = canvas.width / cols;
    const tileH = canvas.height / rows;
    const s = GameEngine.state;
    const m = GameEngine.getCurrentMap();
    GameEngine.ensureMapEntities(m);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isOdd = (r + c) % 2 === 0;
        ctx.fillStyle = isOdd ? m.themeColor : "#19221d";
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    const cropSlot = s.cropsByMap[m.id];
    const farmX = 2 * tileW;
    const farmY = 5 * tileH;
    AssetRegistry.drawSlot(
      ctx,
      "crops",
      farmX,
      farmY,
      tileW,
      tileH,
      cropSlot.planted ? "#689f38" : "#5d4037",
      cropSlot.planted ? Math.round(cropSlot.growth * 100) + "%" : "FARM"
    );

    const monX = 11 * tileW;
    const monY = 4 * tileH;
    const monHp = s.monsterHpByMap[m.id];
    AssetRegistry.drawSlot(
      ctx,
      "monsters",
      monX,
      monY,
      tileW + 4,
      tileH + 4,
      "#9c3d3d",
      "MON"
    );
    ctx.fillStyle = "#e8e4d8";
    ctx.font = "bold 9px monospace";
    ctx.fillText(m.monster.name + " " + monHp + "/" + m.monster.maxHp, monX - 16, monY - 4);

    const px = s.x * tileW;
    const py = s.y * tileH;
    AssetRegistry.drawSlot(ctx, "hero", px, py, tileW, tileH, "#4f86c6", "PC");

    const petX = Math.max(0, (s.x - 1)) * tileW;
    const petY = py + 4;
    const petColor = s.pet.stage >= 3 ? "#d4af37" : "#90caf9";
    AssetRegistry.drawSlot(ctx, "pets", petX, petY, tileW, tileH - 4, petColor, "4LEG S" + s.pet.stage);
  }

  function sync() {
    renderHud();
    renderCanvas();
  }

  function bindClick(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", () => {
      if (typeof renderDiag === "function") {
        renderDiag("CLICK:" + id);
      }
      fn();
      sync();
    });
  }

  bindClick("btn-save", () => {
    GameEngine.saveToStorage();
    GameEngine.setLog("SAVED");
  });
  bindClick("btn-export-json", () => GameEngine.exportJson());
  bindClick("btn-export-txt", () => GameEngine.exportTxtJournal());
  bindClick("btn-reset", () => GameEngine.resetAll());

  bindClick("cond-good", () => GameEngine.setCondition("good"));
  bindClick("cond-normal", () => GameEngine.setCondition("normal"));
  bindClick("cond-hard", () => GameEngine.setCondition("hard"));

  bindClick("q-daily", () => GameEngine.completeQuest("daily"));
  bindClick("q-weekly", () => GameEngine.completeQuest("weekly"));
  bindClick("q-monthly", () => GameEngine.completeQuest("monthly"));

  bindClick("act-farm", () => GameEngine.doFarm());
  bindClick("act-fish", () => GameEngine.doFish());
  bindClick("act-battle", () => GameEngine.doBattle());

  bindClick("move-up", () => GameEngine.move(0, -1));
  bindClick("move-down", () => GameEngine.move(0, 1));
  bindClick("move-left", () => GameEngine.move(-1, 0));
  bindClick("move-right", () => GameEngine.move(1, 0));

  bindClick("pet-cycle", () => GameEngine.cyclePet());
  bindClick("pet-evolve", () => GameEngine.evolvePet());

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") GameEngine.move(0, -1);
    else if (e.key === "ArrowDown" || e.key === "s") GameEngine.move(0, 1);
    else if (e.key === "ArrowLeft" || e.key === "a") GameEngine.move(-1, 0);
    else if (e.key === "ArrowRight" || e.key === "d") GameEngine.move(1, 0);
    else return;
    if (typeof renderDiag === "function") {
      renderDiag("KEY:" + e.key);
    }
    sync();
  });

  GameEngine.init();
  sync();
  if (typeof renderDiag === "function") {
    renderDiag("READY_OK");
  }
})();
