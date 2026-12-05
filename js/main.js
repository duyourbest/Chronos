(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  let activeTab = "quest";

  const hudMap = document.getElementById("hud-map");
  const hudLv = document.getElementById("hud-lv");
  const hudEnergy = document.getElementById("hud-energy");
  const hudCoin = document.getElementById("hud-coin");
  const hudWater = document.getElementById("hud-water");
  const hudRule = document.getElementById("hud-rule");
  const hudBoss = document.getElementById("hud-boss");
  const hudStats = document.getElementById("hud-stats");
  const hudDetail = document.getElementById("hud-detail");
  const hudNodes = document.getElementById("hud-nodes");
  const hudPetBox = document.getElementById("hud-pet-box");
  const hudHomestead = document.getElementById("hud-homestead");
  const hudBuild = document.getElementById("hud-build");
  const hudCouponBox = document.getElementById("hud-coupon-box");
  const hudCodexReview = document.getElementById("hud-codex-review");
  const farmGridEl = document.getElementById("farm-grid");
  const questListEl = document.getElementById("quest-list");
  const logStrip = document.getElementById("log-strip");
  const journalInput = document.getElementById("journal-input");
  const fileInput = document.getElementById("file-import-json");

  function safeRun(label, fn) {
    try {
      return fn();
    } catch (err) {
      console.error("[Chronos:" + label + "]", err);
      if (logStrip) {
        logStrip.textContent = "[" + label + " 오류] " + (err && err.message ? err.message : err);
      }
      return null;
    }
  }

  function setActiveTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === "tab-panel-" + tabName);
    });
  }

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
      const weakTag = q.stat === weakKey ? " [약점]" : "";
      const doneTag = q.done ? " ✔완료" : "";
      btn.textContent =
        (q.id === s.selectedQuestId ? "▶ " : "") +
        "[" + STAT_LABELS[q.stat] + weakTag + "] " +
        q.title + doneTag;
      btn.addEventListener("click", () => {
        safeRun("selectQuest", () => GameEngine.selectQuest(q.id));
        safeRun("sync", sync);
      });
      questListEl.appendChild(btn);
    });
  }

  function renderFarm() {
    if (!farmGridEl) return;
    const s = GameEngine.state;
    farmGridEl.innerHTML = "";

    s.farmPlots.forEach((plot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const ready = Boolean(plot.cropName && plot.daysGrown >= plot.daysReq);
      btn.className =
        "farm-cell" +
        (ready ? " is-ready" : plot.wateredToday ? " is-watered" : "");
      if (!plot.cropName) {
        btn.textContent = "밭" + plot.id + "\n빈칸";
      } else if (ready) {
        btn.textContent = "밭" + plot.id + "\n수확!";
      } else {
        btn.textContent = "밭" + plot.id + "\n" + plot.daysGrown + "/" + plot.daysReq + "일";
      }
      btn.addEventListener("click", () => {
        safeRun("farmPlot", () => {
          if (ready) GameEngine.harvestCrops();
          else GameEngine.plantOrWaterFarm();
        });
        safeRun("sync", sync);
      });
      farmGridEl.appendChild(btn);
    });
  }

  function renderHud() {
    const s = GameEngine.state;
    const m = GameEngine.getCurrentMap();
    const spec = FormulaCore.getConditionSpec(s.condition);
    const reqXp = FormulaCore.requiredXpForLevel(s.level);
    const weakKey = FormulaCore.getWeakestStatKey(s.stats);
    const aura = FormulaCore.getAuraGrade(s.stats);
    const selectedQ = GameEngine.getSelectedQuest();
    const pet = PetCore.getBreed(s.pet.breedId);
    const stageInfo = PetCore.getStageInfo(s.pet.stage);
    const mod = GameEngine.getBuildMod();
    const coinCap = GameEngine.getDailyCoinCap();
    const nodeCap = GameEngine.getDailyNodeCap();
    const chapter =
      typeof WorldEvents !== "undefined"
        ? WorldEvents.getChapter(s.monthNum || m.id)
        : { month: m.id, season: m.season || "", mapName: m.name, branchA: "A", branchB: "B" };
    const coach =
      typeof WorldEvents !== "undefined"
        ? WorldEvents.getCoach(s.world && s.world.coachId)
        : { name: "세레나", role: "코치", advice: "" };
    const chosenBranch = (s.world && s.world.chosenBranches && s.world.chosenBranches[chapter.month]) || "미선택";

    if (hudMap) hudMap.textContent = "D" + s.dayCount + " · " + chapter.month + "월(" + m.id + "/12)";
    if (hudLv) hudLv.textContent = "Lv." + s.level + " (" + s.xp + "/" + reqXp + " XP)";
    if (hudEnergy) hudEnergy.textContent = "EN " + s.energy + "/" + s.maxEnergy;
    if (hudCoin) hudCoin.textContent = s.coins + "C · 별빛" + (s.starlightSand || 0);
    if (hudWater) hudWater.textContent = "물 " + s.waterCans + "통";

    if (hudRule) {
      hudRule.textContent =
        "하루 인정: " + spec.label + " " + spec.minQuestsForDay + "개 (오늘 " + s.dailyDoneCount + "개)" +
        " · 코인상한(" + s.dailyCoinsEarned + "/" + coinCap + ") · 오라[" + aura + "]";
    }

    if (hudBoss) {
      hudBoss.textContent =
        s.boss.name + " · HP " + s.boss.hp + "/" + s.boss.maxHp +
        " · 패턴 " + s.boss.phase + "단계 (약점 스탯 1.5배)";
    }

    if (hudStats) {
      hudStats.textContent = ALL_STAT_KEYS.map((k) => {
        const val = Number(s.stats[k] || 0);
        const stage = FormulaCore.getAppearanceStage(val);
        const mark = k === weakKey ? "[약점]" : "";
        return STAT_LABELS[k] + mark + " " + val.toFixed(2) + "(S" + stage + ")";
      }).join(" | ");
    }

    if (hudDetail) {
      const selStat = selectedQ ? selectedQ.stat : "health";
      hudDetail.textContent =
        "선택 스탯[" + STAT_LABELS[selStat] + "]: " + STAT_SUBSKILLS[selStat] +
        " · " + coach.name + ": " + coach.advice;
    }

    if (hudNodes) {
      const nodeNames = s.resourceNodes.length
        ? s.resourceNodes.map((n) => n.label + "(" + n.item + ")").join(", ")
        : "없음";
      hudNodes.textContent =
        "노드(" + s.resourceNodes.length + "): " + nodeNames +
        " · 채집 " + s.dailyNodesHarvested + "/" + nodeCap;
    }

    if (hudPetBox) {
      const ownedCount = (s.pet.ownedIds || [s.pet.breedId]).length;
      hudPetBox.textContent =
        "[" + pet.no + "] " + pet.name + " (" + pet.grade + " · " + pet.personality + " · " + pet.statsTag + ")\n" +
        "스킬 [" + pet.skillName + "]: " + pet.skillDesc + "\n" +
        stageInfo.label + " (" + stageInfo.sizePx + ") · EXP " + s.pet.exp +
        " · 호감도 " + (s.pet.affection || 50) + " · 배부름 " + (s.pet.hunger || 70) + "\n" +
        "별빛모래 " + (s.starlightSand || 0) + " (소환3) · 천장 " + (s.pet.pityCount || 0) + "/10" +
        " · 영혼조각 " + (s.pet.soulShards || 0) + " · 간식 " + (s.pet.snacks || 0) + " · 보유 " + ownedCount + "/15";
    }

    if (hudHomestead) {
      const resText = Object.entries(s.resources || {}).length
        ? Object.entries(s.resources).map(([k, v]) => k + "x" + v).join(", ")
        : "아직 없음";
      hudHomestead.textContent =
        chapter.month + "월 [" + chapter.season + "] " + chapter.mapName + " (작물: " + m.cropName + ")\n" +
        "분기(" + chosenBranch + "): A=" + chapter.branchA + " / B=" + chapter.branchB + "\n" +
        "코치 [" + coach.name + "·" + coach.role + "]: " + coach.advice + "\n" +
        "보유 자원: " + resText;
    }

    if (hudBuild) {
      const selSk = BuildCore.getSkill(s.build.selectedSkillId);
      const selRank = Number(s.build.skillRanks[selSk.id] || 0);
      const perkNames = mod.activePerks.map((id) => BuildCore.getPerk(id).name).join(", ");
      const relicNames = s.build.ownedRelics.map((id) => BuildCore.getRelic(id).name).join(", ");
      hudBuild.textContent =
        "보유 SP: " + s.skillPoints + " · 선택 스킬: " + selSk.name + " (Lv." + selRank + " / " + selSk.desc + ")\n" +
        "퍽 슬롯(" + mod.slotLimit + "칸): " + (perkNames || "없음") + "\n" +
        "보유 유물(" + s.build.ownedRelics.length + "종): " + (relicNames || "없음");
    }

    if (hudCouponBox) {
      const cpn = BuildCore.getCoupon(s.build.selectedCouponId);
      const redCount = (s.build.redeemedCoupons || []).length;
      hudCouponBox.textContent =
        "선택 쿠폰: " + cpn.name + " (" + cpn.cost + "C · " + cpn.note + ")\n" +
        "교환한 쿠폰: " + redCount + "건" +
        (redCount ? " [" + s.build.redeemedCoupons[redCount - 1] + "]" : "");
    }

    if (hudCodexReview) {
      const snapshots = (s.world && s.world.weeklySnapshots) || [];
      const snapSummary =
        typeof WorldEvents !== "undefined"
          ? WorldEvents.formatSnapshotComparison(snapshots)
          : "스냅샷 " + snapshots.length + "건";
      const journalDays = Object.keys(GameEngine.journals || {});
      hudCodexReview.textContent =
        snapSummary + "\n" +
        "도감(" + s.codex.length + "종): " + (s.codex.length ? s.codex.join(", ") : "없음") +
        " · 일지: " + (journalDays.length ? journalDays.join(", ") : "없음");
    }

    if (logStrip) logStrip.textContent = s.log;

    ["good", "normal", "hard"].forEach((c) => {
      const btn = document.getElementById("cond-" + c);
      if (btn) btn.classList.toggle("is-active", s.condition === c);
    });

    renderQuests();
    renderFarm();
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

    s.resourceNodes.forEach((node) => {
      if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
        AssetRegistry.drawSlot(ctx, "crops", node.x * tileW, node.y * tileH, tileW, tileH, "#57a773", "노드");
      }
    });

    const bossX = 12 * tileW;
    const bossY = 2 * tileH;
    const hpRatio = Math.max(0, s.boss.hp / s.boss.maxHp);
    ctx.fillStyle = s.hitFlashTimer > 0 ? "#ffd54f" : "#8e3535";
    ctx.fillRect(bossX, bossY, tileW + 8, tileH + 8);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(bossX, bossY, tileW + 8, tileH + 8);
    ctx.fillStyle = "#e55353";
    ctx.fillRect(bossX - 10, bossY - 10, Math.round(64 * hpRatio), 6);

    const px = s.x * tileW;
    const py = s.y * tileH;
    const avg = STAT_KEYS.reduce((a, k) => a + Number(s.stats[k] || 0), 0) / STAT_KEYS.length;
    const heroStage = FormulaCore.getAppearanceStage(avg);
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(ctx, "hero", px, py, tileW, tileH, "#4f86c6", "PC S" + heroStage);
    }

    const petX = Math.max(0, s.x - 1) * tileW;
    const petY = py + 4;
    const isHighStage = s.pet.stage >= 3;
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(
        ctx,
        "pets",
        petX,
        petY,
        tileW,
        tileH - 4,
        isHighStage ? "#d4af37" : "#90caf9",
        "4LEG S" + s.pet.stage
      );
    }

    if (s.hitFlashTimer > 0) s.hitFlashTimer -= 1;
  }

  function sync() {
    renderHud();
    renderCanvas();
  }

  function bindClick(id, fn) {
    const el = document.getElementById(id);
    if (!el) {
      console.warn("[Chronos:bindClick] 버튼을 찾을 수 없음:", id);
      return;
    }
    el.addEventListener("click", () => {
      safeRun("click:" + id, fn);
      safeRun("sync", sync);
    });
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      safeRun("tab:" + (btn.dataset.tab || "quest"), () => {
        setActiveTab(btn.dataset.tab || "quest");
      });
      safeRun("sync", sync);
    });
  });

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
      safeRun("import-json", () => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          safeRun("onload-json", () => {
            GameEngine.importFromJsonText(String(reader.result || ""));
            fileInput.value = "";
            sync();
          });
        };
        reader.readAsText(file, "utf-8");
      });
    });
  }
  bindClick("btn-export-txt", () => GameEngine.exportTxtJournal());
  bindClick("btn-export-txt-tab", () => GameEngine.exportTxtJournal());
  bindClick("btn-reset", () => GameEngine.resetAll());

  bindClick("cond-good", () => GameEngine.setCondition("good"));
  bindClick("cond-normal", () => GameEngine.setCondition("normal"));
  bindClick("cond-hard", () => GameEngine.setCondition("hard"));

  bindClick("btn-add-quest", () => {
    const titleEl = document.getElementById("new-quest-title");
    const statEl = document.getElementById("new-quest-stat");
    GameEngine.addQuest(titleEl ? titleEl.value : "", statEl ? statEl.value : "career");
    if (titleEl) titleEl.value = "";
  });
  bindClick("btn-do-quest", () => GameEngine.completeSelectedQuest(false));
  bindClick("btn-elite-quest", () => GameEngine.completeSelectedQuest(true));
  bindClick("btn-undo-quest", () => GameEngine.undoLastQuest());
  bindClick("btn-balance-stats", () => GameEngine.growFiveStatsBalanced());
  bindClick("btn-new-day", () => GameEngine.nextDay());

  bindClick("btn-plant-water", () => GameEngine.plantOrWaterFarm());
  bindClick("btn-harvest-all", () => GameEngine.harvestCrops());
  bindClick("btn-gather-node", () => GameEngine.gatherResourceNode());

  bindClick("btn-cycle-coach", () => GameEngine.cycleCoach());
  bindClick("btn-branch-a", () => GameEngine.chooseBranch("A"));
  bindClick("btn-branch-b", () => GameEngine.chooseBranch("B"));

  bindClick("btn-cycle-skill-sel", () => GameEngine.cycleSelectedSkill());
  bindClick("btn-invest-skill", () => GameEngine.investSelectedSkill());
  bindClick("btn-reset-skills", () => GameEngine.resetSkills());
  bindClick("btn-cycle-perk", () => GameEngine.cycleEquippedPerk());
  bindClick("btn-unlock-relic", () => GameEngine.unlockOrCycleRelic());
  bindClick("btn-cycle-coupon", () => GameEngine.cycleSelectedCoupon());
  bindClick("btn-buy-coupon", () => GameEngine.buySelectedCoupon());
  bindClick("btn-save-snapshot", () => {
    GameEngine.recordWeeklyReview(journalInput ? journalInput.value : "");
  });
  bindClick("btn-next-month", () => GameEngine.advanceMonthChapter());

  bindClick("btn-save-journal", () => {
    GameEngine.saveJournal(journalInput ? journalInput.value : "");
    if (journalInput) journalInput.value = "";
  });

  bindClick("pet-pat", () => {
    if (GameEngine.state.pet.snacks > 0 && GameEngine.state.pet.hunger <= 55) {
      GameEngine.feedPetSnack();
    } else {
      GameEngine.petPat();
    }
  });
  bindClick("pet-cycle", () => GameEngine.summonPetWithSand());
  bindClick("pet-evolve", () => GameEngine.evolvePet());

  bindClick("move-up", () => GameEngine.move(0, -1));
  bindClick("move-down", () => GameEngine.move(0, 1));
  bindClick("move-left", () => GameEngine.move(-1, 0));
  bindClick("move-right", () => GameEngine.move(1, 0));

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      return;
    }
    if (e.key === "ArrowUp" || e.key === "w") GameEngine.move(0, -1);
    else if (e.key === "ArrowDown" || e.key === "s") GameEngine.move(0, 1);
    else if (e.key === "ArrowLeft" || e.key === "a") GameEngine.move(-1, 0);
    else if (e.key === "ArrowRight" || e.key === "d") GameEngine.move(1, 0);
    else return;
    safeRun("sync", sync);
  });

  safeRun("init", () => {
    if (typeof GameEngine !== "undefined" && GameEngine.init) {
      GameEngine.init();
    }
    if (typeof DiagnosticCore !== "undefined") {
      const diag = DiagnosticCore.runCheck();
      console.log("[Chronos:Diag]", diag);
      if (!diag.ok && typeof GameEngine !== "undefined") {
        GameEngine.setLog(DiagnosticCore.formatSummary(diag));
      }
    }
  });
  setActiveTab(activeTab);
  safeRun("initial-sync", sync);
})();
