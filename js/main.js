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

  function getEngine() {
    if (typeof window !== "undefined" && window.GameEngine) {
      return window.GameEngine;
    }
    if (typeof GameEngine !== "undefined") {
      return GameEngine;
    }
    return null;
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
    const engine = getEngine();
    if (!questListEl || !engine || !engine.state) return;
    const s = engine.state;
    const weakKey = typeof FormulaCore !== "undefined" ? FormulaCore.getWeakestStatKey(s.stats) : "health";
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
        safeRun("selectQuest", () => engine.selectQuest(q.id));
        safeRun("sync", sync);
      });
      questListEl.appendChild(btn);
    });
  }

  function renderFarm() {
    const engine = getEngine();
    if (!farmGridEl || !engine || !engine.state) return;
    const s = engine.state;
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
          if (ready) engine.harvestCrops();
          else engine.plantOrWaterFarm();
        });
        safeRun("sync", sync);
      });
      farmGridEl.appendChild(btn);
    });
  }

  function ensureHomesteadControls() {
    const farmPanel = document.getElementById("tab-panel-farm");
    if (!farmPanel || document.getElementById("homestead-extra-controls")) return;

    const wrap = document.createElement("div");
    wrap.id = "homestead-extra-controls";
    wrap.className = "btn-grid-3 mt-6";
    wrap.innerHTML =
      '<button id="btn-care-livestock" type="button" class="px-btn">가축 돌봄/입양</button>' +
      '<button id="btn-upgrade-station" type="button" class="px-btn">작업대 강화/전환</button>' +
      '<button id="btn-cook-dish" type="button" class="px-btn px-btn-accent">요리 버프 조리</button>';

    const anchor = hudHomestead ? hudHomestead.parentElement : farmPanel;
    if (anchor) {
      anchor.appendChild(wrap);
    }

    bindClick("btn-care-livestock", () => {
      const engine = getEngine();
      if (engine && engine.careOrAddLivestock) engine.careOrAddLivestock();
    });
    bindClick("btn-upgrade-station", () => {
      const engine = getEngine();
      if (engine && engine.cycleOrUpgradeStation) engine.cycleOrUpgradeStation();
    });
    bindClick("btn-cook-dish", () => {
      const engine = getEngine();
      if (engine && engine.cookHomesteadDish) engine.cookHomesteadDish();
    });
  }

  function renderHud() {
    const engine = getEngine();
    if (!engine || !engine.state) return;
    const s = engine.state;
    const m = engine.getCurrentMap();
    const spec = FormulaCore.getConditionSpec(s.condition);
    const reqXp = FormulaCore.requiredXpForLevel(s.level);
    const weakKey = FormulaCore.getWeakestStatKey(s.stats);
    const aura = FormulaCore.getAuraGrade(s.stats);
    const selectedQ = engine.getSelectedQuest();
    const pet = PetCore.getBreed(s.pet.breedId);
    const stageInfo = PetCore.getStageInfo(s.pet.stage);
    const mod = engine.getBuildMod();
    const coinCap = engine.getDailyCoinCap();
    const nodeCap = engine.getDailyNodeCap();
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
      const h = s.homestead || {};
      const animals = Array.isArray(h.livestock) ? h.livestock : [];
      const animalText = animals.length
        ? animals.map((a) => a.name + "(" + a.product + (a.caredToday ? "·돌봄완료" : "·대기") + ")").join(", ")
        : "없음";
      const stLv = h.stationLevels || {};
      const stationText =
        "요리대Lv" + (stLv.kitchen || 1) +
        " · 대장간Lv" + (stLv.forge || 1) +
        " · 연금솥Lv" + (stLv.alchemy || 1) +
        " · 재봉틀Lv" + (stLv.tailor || 1) +
        " · 서재Lv" + (stLv.study || 1);
      const dishText = h.dishBuffActive ? "활성(XP·코인상한 보너스)" : "대기중";
      const resText = Object.entries(s.resources || {}).length
        ? Object.entries(s.resources).map(([k, v]) => k + "x" + v).join(", ")
        : "아직 없음";

      hudHomestead.textContent =
        chapter.month + "월 [" + chapter.season + "] " + chapter.mapName + " · 분기(" + chosenBranch + ")\n" +
        "가축(" + animals.length + "/3): " + animalText + "\n" +
        "작업대 5종: " + stationText + " · 요리버프: " + dishText + "\n" +
        "코치 [" + coach.name + "·" + coach.role + "] · 보유 자원: " + resText;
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
      const journalDays = Object.keys(engine.journals || {});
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
    const engine = getEngine();
    if (!ctx || !canvas || !engine || !engine.state) return;
    const s = engine.state;
    const m = engine.getCurrentMap();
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
    const engine = getEngine();
    if (!engine) return;
    engine.saveToStorage();
    engine.setLog("로컬 저장 완료");
  });
  bindClick("btn-export-json", () => {
    const engine = getEngine();
    if (engine) engine.exportJson();
  });
  bindClick("btn-import-json", () => {
    if (fileInput) fileInput.click();
  });
  if (fileInput) {
    fileInput.addEventListener("change", (ev) => {
      safeRun("import-json", () => {
        const engine = getEngine();
        const file = ev.target.files && ev.target.files[0];
        if (!file || !engine) return;
        const reader = new FileReader();
        reader.onload = () => {
          safeRun("onload-json", () => {
            engine.importFromJsonText(String(reader.result || ""));
            fileInput.value = "";
            sync();
          });
        };
        reader.readAsText(file, "utf-8");
      });
    });
  }
  bindClick("btn-export-txt", () => {
    const engine = getEngine();
    if (engine) engine.exportTxtJournal();
  });
  bindClick("btn-export-txt-tab", () => {
    const engine = getEngine();
    if (engine) engine.exportTxtJournal();
  });
  bindClick("btn-reset", () => {
    const engine = getEngine();
    if (engine) engine.resetAll();
  });

  bindClick("cond-good", () => {
    const engine = getEngine();
    if (engine) engine.setCondition("good");
  });
  bindClick("cond-normal", () => {
    const engine = getEngine();
    if (engine) engine.setCondition("normal");
  });
  bindClick("cond-hard", () => {
    const engine = getEngine();
    if (engine) engine.setCondition("hard");
  });

  bindClick("btn-add-quest", () => {
    const engine = getEngine();
    if (!engine) return;
    const titleEl = document.getElementById("new-quest-title");
    const statEl = document.getElementById("new-quest-stat");
    engine.addQuest(titleEl ? titleEl.value : "", statEl ? statEl.value : "career");
    if (titleEl) titleEl.value = "";
  });
  bindClick("btn-do-quest", () => {
    const engine = getEngine();
    if (engine) engine.completeSelectedQuest(false);
  });
  bindClick("btn-elite-quest", () => {
    const engine = getEngine();
    if (engine) engine.completeSelectedQuest(true);
  });
  bindClick("btn-undo-quest", () => {
    const engine = getEngine();
    if (engine) engine.undoLastQuest();
  });
  bindClick("btn-balance-stats", () => {
    const engine = getEngine();
    if (engine) engine.growFiveStatsBalanced();
  });
  bindClick("btn-new-day", () => {
    const engine = getEngine();
    if (engine) engine.nextDay();
  });

  bindClick("btn-plant-water", () => {
    const engine = getEngine();
    if (engine) engine.plantOrWaterFarm();
  });
  bindClick("btn-harvest-all", () => {
    const engine = getEngine();
    if (engine) engine.harvestCrops();
  });
  bindClick("btn-gather-node", () => {
    const engine = getEngine();
    if (engine) engine.gatherResourceNode();
  });

  bindClick("btn-cycle-coach", () => {
    const engine = getEngine();
    if (engine) engine.cycleCoach();
  });
  bindClick("btn-branch-a", () => {
    const engine = getEngine();
    if (engine) engine.chooseBranch("A");
  });
  bindClick("btn-branch-b", () => {
    const engine = getEngine();
    if (engine) engine.chooseBranch("B");
  });

  bindClick("btn-cycle-skill-sel", () => {
    const engine = getEngine();
    if (engine) engine.cycleSelectedSkill();
  });
  bindClick("btn-invest-skill", () => {
    const engine = getEngine();
    if (engine) engine.investSelectedSkill();
  });
  bindClick("btn-reset-skills", () => {
    const engine = getEngine();
    if (engine) engine.resetSkills();
  });
  bindClick("btn-cycle-perk", () => {
    const engine = getEngine();
    if (engine) engine.cycleEquippedPerk();
  });
  bindClick("btn-unlock-relic", () => {
    const engine = getEngine();
    if (engine) engine.unlockOrCycleRelic();
  });
  bindClick("btn-cycle-coupon", () => {
    const engine = getEngine();
    if (engine) engine.cycleSelectedCoupon();
  });
  bindClick("btn-buy-coupon", () => {
    const engine = getEngine();
    if (engine) engine.buySelectedCoupon();
  });
  bindClick("btn-save-snapshot", () => {
    const engine = getEngine();
    if (engine) engine.recordWeeklyReview(journalInput ? journalInput.value : "");
  });
  bindClick("btn-next-month", () => {
    const engine = getEngine();
    if (engine) engine.advanceMonthChapter();
  });

  bindClick("btn-save-journal", () => {
    const engine = getEngine();
    if (!engine) return;
    engine.saveJournal(journalInput ? journalInput.value : "");
    if (journalInput) journalInput.value = "";
  });

  bindClick("pet-pat", () => {
    const engine = getEngine();
    if (!engine) return;
    if (engine.state.pet.snacks > 0 && engine.state.pet.hunger <= 55) {
      engine.feedPetSnack();
    } else {
      engine.petPat();
    }
  });
  bindClick("pet-cycle", () => {
    const engine = getEngine();
    if (engine) engine.summonPetWithSand();
  });
  bindClick("pet-evolve", () => {
    const engine = getEngine();
    if (engine) engine.evolvePet();
  });

  bindClick("move-up", () => {
    const engine = getEngine();
    if (engine) engine.move(0, -1);
  });
  bindClick("move-down", () => {
    const engine = getEngine();
    if (engine) engine.move(0, 1);
  });
  bindClick("move-left", () => {
    const engine = getEngine();
    if (engine) engine.move(-1, 0);
  });
  bindClick("move-right", () => {
    const engine = getEngine();
    if (engine) engine.move(1, 0);
  });

  window.addEventListener("keydown", (e) => {
    const engine = getEngine();
    if (!engine) return;
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      return;
    }
    if (e.key === "ArrowUp" || e.key === "w") engine.move(0, -1);
    else if (e.key === "ArrowDown" || e.key === "s") engine.move(0, 1);
    else if (e.key === "ArrowLeft" || e.key === "a") engine.move(-1, 0);
    else if (e.key === "ArrowRight" || e.key === "d") engine.move(1, 0);
    else return;
    safeRun("sync", sync);
  });

  safeRun("init", () => {
    const engine = getEngine();
    if (engine && engine.init) {
      engine.init();
    }
    ensureHomesteadControls();
    if (typeof DiagnosticCore !== "undefined") {
      const diag = DiagnosticCore.runCheck();
      console.log("[Chronos:Diag]", diag);
      if (!diag.ok && engine) {
        engine.setLog(DiagnosticCore.formatSummary(diag));
      }
    }
  });
  setActiveTab(activeTab);
  safeRun("initial-sync", sync);
})();
