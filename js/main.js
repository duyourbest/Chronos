(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  let activeTab = "quest";
  let buildPerkHitboxes = [];
  let buildSkillNodeHitbox = null;

  const hudMap = document.getElementById("hud-map");
  const hudLv = document.getElementById("hud-lv");
  const hudEnergy = document.getElementById("hud-energy");
  const hudCoin = document.getElementById("hud-coin");
  const hudWater = document.getElementById("hud-water");
  const hudStory = document.getElementById("hud-story");
  const hudQuestPreview = document.getElementById("hud-quest-preview");
  const hudRule = document.getElementById("hud-rule");
  const hudBoss = document.getElementById("hud-boss");
  const hudNodes = document.getElementById("hud-nodes");
  const hudPetBox = document.getElementById("hud-pet-box");
  const hudHomestead = document.getElementById("hud-homestead");
  const hudBuild = document.getElementById("hud-build");
  const hudCouponBox = document.getElementById("hud-coupon-box");
  const hudCodexReview = document.getElementById("hud-codex-review");
  const hudStatSheet = document.getElementById("hud-stat-sheet");
  const farmGridEl = document.getElementById("farm-grid");
  const questListEl = document.getElementById("quest-list");
  const logStrip = document.getElementById("log-strip");
  const journalInput = document.getElementById("journal-input");
  const oneThingInput = document.getElementById("one-thing-input");
  const fileInput = document.getElementById("file-import-json");

  function getEngine() {
    if (typeof window !== "undefined" && window.GameEngine) return window.GameEngine;
    if (typeof GameEngine !== "undefined") return GameEngine;
    return null;
  }

  function safeRun(label, fn) {
    try {
      return fn();
    } catch (err) {
      if (logStrip) {
        logStrip.textContent = "[" + label + "] " + (err && err.message ? err.message : err);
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
    if (canvas) {
      canvas.style.cursor = "default";
    }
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

  function getCoachingLine(s, weakKey, snapshots) {
    if (s.condition === "hard") {
      return "코칭: 컨디션이 '힘듦'이네. 기준을 낮춘 채 2개만 해내도 오늘은 충분히 이긴 날이야.";
    }
    if (snapshots && snapshots.length >= 2) {
      const prev = snapshots[snapshots.length - 2];
      const curr = snapshots[snapshots.length - 1];
      const diff = Number((Number(curr.totalStat || 0) - Number(prev.totalStat || 0)).toFixed(2));
      return (
        "코칭: 지난 스냅샷 대비 총 스탯 " +
        (diff >= 0 ? "+" : "") +
        diff +
        " 변화. " +
        STAT_LABELS[weakKey] +
        " 한 걸음이 균형을 만든다."
      );
    }
    return "코칭: 지금 가장 약한 [" + STAT_LABELS[weakKey] + "] 퀘스트 1개만 먼저 끝내 보자.";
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
    const storyArc = engine.getStoryArc ? engine.getStoryArc(s.monthNum || m.id) : { title: m.name, premise: "" };
    const coach =
      typeof WorldEvents !== "undefined"
        ? WorldEvents.getCoach(s.world && s.world.coachId)
        : { name: "세레나", role: "코치", advice: "" };
    const chosenBranch = (s.world && s.world.chosenBranches && s.world.chosenBranches[chapter.month]) || "미선택";
    const avg = STAT_KEYS.reduce((a, k) => a + Number(s.stats[k] || 0), 0) / STAT_KEYS.length;
    const heroStage = FormulaCore.getAppearanceStage(avg);
    const snapshots = (s.world && s.world.weeklySnapshots) || [];

    let strongestKey = STAT_KEYS[0];
    STAT_KEYS.forEach((k) => {
      if (Number(s.stats[k] || 0) > Number(s.stats[strongestKey] || 0)) {
        strongestKey = k;
      }
    });

    if (hudMap) hudMap.textContent = "D" + s.dayCount + " · " + chapter.month + "월(" + m.id + "/12)";
    if (hudLv) hudLv.textContent = "Lv." + s.level + " (" + s.xp + "/" + reqXp + " XP)";
    if (hudEnergy) hudEnergy.textContent = "EN " + s.energy + "/" + s.maxEnergy;
    if (hudCoin) hudCoin.textContent = s.coins + "C · 별빛" + (s.starlightSand || 0);
    if (hudWater) hudWater.textContent = "물 " + s.waterCans + "통";

    if (hudStory) {
      hudStory.textContent =
        storyArc.title + " (진척 " + (s.chapterProgress || 0) + "%)\n" +
        storyArc.premise + "\n" +
        "오늘의 원씽: " + (s.oneThing || "오늘 핵심 루틴 1개 끝내기");
    }

    if (hudRule) {
      hudRule.textContent =
        "하루 인정: " + spec.label + " " + spec.minQuestsForDay + "개 (오늘 " + s.dailyDoneCount + "개)" +
        " · 코인상한(" + s.dailyCoinsEarned + "/" + coinCap + ") · " + getCoachingLine(s, weakKey, snapshots);
    }

    if (hudQuestPreview && selectedQ) {
      const prev = engine.getQuestPreview ? engine.getQuestPreview(selectedQ, false) : { xp: 10, coin: 1, dmg: 12, isWeak: false };
      hudQuestPreview.textContent =
        "선택 [" + STAT_LABELS[selectedQ.stat] + "] · " + STAT_SUBSKILLS[selectedQ.stat] + "\n" +
        "예상 보상: +" + prev.xp + "XP · +" + prev.coin + "C · 보스 -" + prev.dmg +
        (prev.isWeak ? " [약점 상성 적용!]" : "");
    }

    if (hudBoss) {
      hudBoss.textContent =
        s.boss.name + " · HP " + s.boss.hp + "/" + s.boss.maxHp +
        " · 패턴 " + s.boss.phase + "단계 (약점 스탯 1.5배)";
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
      const snapSummary =
        typeof WorldEvents !== "undefined"
          ? WorldEvents.formatSnapshotComparison(snapshots)
          : "스냅샷 " + snapshots.length + "건";
      const journalDays = Object.keys(engine.journals || {});
      hudCodexReview.textContent =
        snapSummary + "\n" +
        getCoachingLine(s, weakKey, snapshots) + "\n" +
        "도감(" + s.codex.length + "종): " + (s.codex.length ? s.codex.join(", ") : "없음") +
        " · 일지: " + (journalDays.length ? journalDays.join(", ") : "없음");
    }

    if (hudStatSheet) {
      const statLines = ALL_STAT_KEYS.map((k) => {
        const val = Number(s.stats[k] || 0);
        const stg = FormulaCore.getAppearanceStage(val);
        const tag = k === weakKey ? " [약점]" : k === strongestKey ? " [최고]" : "";
        return "- " + STAT_LABELS[k] + tag + ": " + val.toFixed(2) + " / 10.00 (외형 S" + stg + ") · " + STAT_SUBSKILLS[k];
      });
      hudStatSheet.textContent =
        "Lv." + s.level + " · 평균 스탯 " + avg.toFixed(2) + " (외형 S" + heroStage + ") · 오라 [" + aura + "]\n" +
        "연속 " + s.streakDays + "일 · 휴식 쿠폰 " + (s.restCoupons || 0) + "장 · 보유 SP " + s.skillPoints + "\n" +
        statLines.join("\n");
    }

    if (logStrip) logStrip.textContent = s.log;

    ["good", "normal", "hard"].forEach((c) => {
      const btn = document.getElementById("cond-" + c);
      if (btn) btn.classList.toggle("is-active", s.condition === c);
    });

    renderQuests();
    renderFarm();
  }

  function drawSceneBadge(text, bgColor) {
    ctx.fillStyle = "rgba(12, 17, 15, 0.78)";
    ctx.fillRect(8, 8, Math.min(canvas.width - 16, text.length * 9 + 18), 22);
    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, Math.min(canvas.width - 16, text.length * 9 + 18), 22);
    ctx.fillStyle = "#f2f5f3";
    ctx.font = "bold 12px monospace";
    ctx.fillText(text, 16, 23);
  }

  function drawCharacterPose(x, y, w, h, stage, roleLabel, accentColor) {
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(ctx, "hero", x, y, w, h, accentColor, roleLabel);
      return;
    }
    ctx.fillStyle = accentColor;
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.fillText(roleLabel, x + 6, y + h + 11);
  }

  function drawPetCompanion(x, y, w, h, stage) {
    const color = stage >= 3 ? "#d4af37" : "#90caf9";
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(ctx, "pets", x, y, w, h, color, "4LEG S" + stage);
      return;
    }
    ctx.fillStyle = color;
    ctx.fillRect(x + 8, y + 10, w - 16, h - 14);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 8, y + 10, w - 16, h - 14);
  }

  function renderMonsterFieldScene(s, m, cols, rows, tileW, tileH, heroStage) {
    buildPerkHitboxes = [];
    buildSkillNodeHitbox = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? m.themeColor : "#19221d";
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    drawSceneBadge("1. 몬스터 필드 · " + (s.monthNum || m.id) + "장 진행(" + (s.chapterProgress || 0) + "%)", "#e55353");

    s.resourceNodes.forEach((node) => {
      if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
        AssetRegistry.drawSlot(ctx, "crops", node.x * tileW, node.y * tileH, tileW, tileH, "#57a773", "노드");
      }
    });

    const bossX = 11.5 * tileW;
    const bossY = 2.2 * tileH;
    const hpRatio = Math.max(0, s.boss.hp / s.boss.maxHp);
    ctx.fillStyle = s.hitFlashTimer > 0 ? "#ffd54f" : "#8e3535";
    ctx.fillRect(bossX, bossY, tileW + 10, tileH + 10);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(bossX, bossY, tileW + 10, tileH + 10);
    ctx.fillStyle = "#e55353";
    ctx.fillRect(bossX - 10, bossY - 10, Math.round(64 * hpRatio), 6);
    ctx.fillStyle = "#ffd6d6";
    ctx.font = "bold 10px monospace";
    ctx.fillText("BOSS P" + s.boss.phase, bossX - 6, bossY + tileH + 22);

    const px = s.x * tileW;
    const py = s.y * tileH;
    drawCharacterPose(px, py, tileW, tileH, heroStage, "전투 S" + heroStage, "#4f86c6");
    drawPetCompanion(Math.max(0, s.x - 1) * tileW, py + 4, tileW, tileH - 4, s.pet.stage);
  }

  function renderHomesteadScene(s, cols, rows, tileW, tileH, heroStage) {
    buildPerkHitboxes = [];
    buildSkillNodeHitbox = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let cellColor = "#243326";
        if (c <= 4 && r >= 2 && r <= 7) {
          cellColor = "#3b2c1e";
        } else if (c >= 11 && r >= 3) {
          cellColor = "#1f4963";
        } else if ((r + c) % 2 === 0) {
          cellColor = "#293b2a";
        }
        ctx.fillStyle = cellColor;
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    drawSceneBadge("2. 농사 · 광질 · 낚시 터", "#66bb6a");

    ctx.fillStyle = "#d7c09d";
    ctx.font = "bold 10px monospace";
    ctx.fillText("농사밭", 1.2 * tileW, 1.8 * tileH);

    const oreX = 7 * tileW;
    const oreY = 2.5 * tileH;
    ctx.fillStyle = "#6d7b8d";
    ctx.fillRect(oreX, oreY, tileW, tileH);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(oreX, oreY, tileW, tileH);
    ctx.fillStyle = "#e0ecff";
    ctx.fillText("광맥", oreX + 6, oreY + tileH + 12);

    ctx.fillStyle = "#9be7ff";
    ctx.fillText("낚시터", 11.8 * tileW, 2.5 * tileH);
    ctx.strokeStyle = "#81d4fa";
    ctx.strokeRect(11.6 * tileW, 4.5 * tileH, 16, 6);

    const charX = 6.5 * tileW;
    const charY = 5.5 * tileH;
    drawCharacterPose(charX, charY, tileW, tileH, heroStage, "채집/농부", "#66bb6a");
    drawPetCompanion(5.3 * tileW, charY + 4, tileW, tileH - 4, s.pet.stage);
  }

  function renderBuildTreeScene(s, cols, rows, tileW, tileH, heroStage) {
    buildPerkHitboxes = [];
    buildSkillNodeHitbox = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#1b2230" : "#151b26";
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(96, 125, 175, 0.16)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    drawSceneBadge("3. 퍽 스킬트리 & 유물 세팅 (클릭 즉시 적용)", "#ab82ff");

    const engine = getEngine();
    const mod =
      engine && engine.getBuildMod
        ? engine.getBuildMod()
        : { activePerks: [], slotLimit: 3 };

    const slotSize = Math.min(tileW * 0.92, tileH * 0.92);
    for (let i = 0; i < 4; i++) {
      const nx = (6.8 + i * 1.8) * tileW;
      const ny = 2.2 * tileH;
      const active = i < (mod.slotLimit || 3);
      const isSelectedSlot = ((s.build && s.build.perkCursor) || 0) % Math.max(1, mod.slotLimit || 3) === i && active;

      ctx.fillStyle = active ? (isSelectedSlot ? "#6c48ad" : "#4c3575") : "#242936";
      ctx.fillRect(nx, ny, slotSize, slotSize);
      ctx.strokeStyle = isSelectedSlot ? "#ffe082" : active ? "#c7a4ff" : "#555d70";
      ctx.lineWidth = isSelectedSlot ? 2.5 : 2;
      ctx.strokeRect(nx, ny, slotSize, slotSize);

      ctx.fillStyle = "#ece4ff";
      ctx.font = "bold 9px monospace";
      ctx.fillText(active ? "퍽" + (i + 1) : "잠금", nx + 5, ny + slotSize * 0.62);

      if (active) {
        buildPerkHitboxes.push({
          slotIndex: i,
          x: nx,
          y: ny,
          w: slotSize,
          h: slotSize
        });
      }
    }

    const totalRanks = Object.values((s.build && s.build.skillRanks) || {}).reduce(
      (a, b) => a + Number(b || 0),
      0
    );
    const skillNodeX = 10.6 * tileW;
    const skillNodeY = 5.0 * tileH;
    const skillNodeW = tileW * 1.35;
    const skillNodeH = tileH * 1.05;

    ctx.strokeStyle = "#8a63d2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8.8 * tileW, 3.1 * tileH);
    ctx.lineTo(skillNodeX + skillNodeW * 0.5, skillNodeY);
    ctx.stroke();

    ctx.fillStyle = (s.skillPoints || 0) > 0 ? "#244766" : "#2d3b55";
    ctx.fillRect(skillNodeX, skillNodeY, skillNodeW, skillNodeH);
    ctx.strokeStyle = (s.skillPoints || 0) > 0 ? "#80d8ff" : "#7cc4fa";
    ctx.lineWidth = 2;
    ctx.strokeRect(skillNodeX, skillNodeY, skillNodeW, skillNodeH);

    ctx.fillStyle = "#d8f0ff";
    ctx.font = "bold 10px monospace";
    ctx.fillText(
      (s.skillPoints || 0) > 0 ? "SP+" + totalRanks + "(투자)" : "SP+" + totalRanks + "(전환)",
      skillNodeX + 4,
      skillNodeY + skillNodeH * 0.62
    );

    buildSkillNodeHitbox = {
      x: skillNodeX,
      y: skillNodeY,
      w: skillNodeW,
      h: skillNodeH
    };

    const charX = 3.5 * tileW;
    const charY = 5.2 * tileH;
    drawCharacterPose(charX, charY, tileW, tileH, heroStage, "빌드 S" + heroStage, "#9575cd");
    drawPetCompanion(2.3 * tileW, charY + 4, tileW, tileH - 4, s.pet.stage);
  }

  function renderStatShowcaseScene(s, cols, rows, tileW, tileH, heroStage) {
    buildPerkHitboxes = [];
    buildSkillNodeHitbox = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#182428" : "#121b1e";
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(100, 180, 175, 0.15)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }

    const aura = typeof FormulaCore !== "undefined" ? FormulaCore.getAuraGrade(s.stats) : "기본";
    drawSceneBadge("4. 내 스탯 · 외형 S" + heroStage + " · 오라[" + aura + "]", "#4dd0e1");

    const charX = 2.4 * tileW;
    const charY = 4.5 * tileH;
    ctx.strokeStyle = "#4dd0e1";
    ctx.lineWidth = 2;
    ctx.strokeRect(charX - 4, charY - 4, tileW + 8, tileH + 8);
    drawCharacterPose(charX, charY, tileW, tileH, heroStage, "S" + heroStage, "#26a69a");
    drawPetCompanion(1.2 * tileW, charY + 4, tileW, tileH - 4, s.pet.stage);

    const barStartX = 6.2 * tileW;
    const barMaxW = 7.4 * tileW;
    ALL_STAT_KEYS.forEach((k, idx) => {
      const y = (1.6 + idx * 1.05) * tileH;
      const val = Number(s.stats[k] || 0);
      const ratio = Math.max(0, Math.min(1, val / 10));

      ctx.fillStyle = "#cde7ea";
      ctx.font = "bold 10px monospace";
      ctx.fillText(STAT_LABELS[k] + " " + val.toFixed(1), barStartX, y - 3);

      ctx.fillStyle = "#26383d";
      ctx.fillRect(barStartX, y + 1, barMaxW, 8);
      ctx.fillStyle = "#4dd0e1";
      ctx.fillRect(barStartX, y + 1, Math.round(barMaxW * ratio), 8);
    });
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
    const avg = STAT_KEYS.reduce((a, k) => a + Number(s.stats[k] || 0), 0) / STAT_KEYS.length;
    const heroStage = FormulaCore.getAppearanceStage(avg);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (activeTab === "farm") {
      renderHomesteadScene(s, cols, rows, tileW, tileH, heroStage);
    } else if (activeTab === "build") {
      renderBuildTreeScene(s, cols, rows, tileW, tileH, heroStage);
    } else if (activeTab === "stats") {
      renderStatShowcaseScene(s, cols, rows, tileW, tileH, heroStage);
    } else {
      renderMonsterFieldScene(s, m, cols, rows, tileW, tileH, heroStage);
    }

    if (s.hitFlashTimer > 0) s.hitFlashTimer -= 1;
  }

  function getCanvasCoords(ev) {
    if (!canvas) return { x: -1, y: -1 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || canvas.width);
    const scaleY = canvas.height / (rect.height || canvas.height);
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY
    };
  }

  function isInsideBox(pt, box) {
    if (!box) return false;
    return pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;
  }

  if (canvas) {
    canvas.addEventListener("mousemove", (ev) => {
      if (activeTab !== "build") {
        canvas.style.cursor = "default";
        return;
      }
      const pt = getCanvasCoords(ev);
      const hitPerk = buildPerkHitboxes.some((b) => isInsideBox(pt, b));
      const hitSkill = isInsideBox(pt, buildSkillNodeHitbox);
      canvas.style.cursor = hitPerk || hitSkill ? "pointer" : "default";
    });

    canvas.addEventListener("click", (ev) => {
      if (activeTab !== "build") return;
      safeRun("build-canvas-click", () => {
        const engine = getEngine();
        if (!engine || !engine.state) return;
        const pt = getCanvasCoords(ev);

        const clickedPerk = buildPerkHitboxes.find((b) => isInsideBox(pt, b));
        if (clickedPerk) {
          engine.state.build.perkCursor = clickedPerk.slotIndex;
          engine.cycleEquippedPerk();
          sync();
          return;
        }

        if (isInsideBox(pt, buildSkillNodeHitbox)) {
          if ((engine.state.skillPoints || 0) > 0) {
            engine.investSelectedSkill();
          } else {
            engine.cycleSelectedSkill();
          }
          sync();
        }
      });
    });
  }

  function sync() {
    renderHud();
    renderCanvas();
  }

  function bindClick(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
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

  bindClick("btn-set-onething", () => {
    const engine = getEngine();
    if (!engine) return;
    engine.setOneThing(oneThingInput ? oneThingInput.value : "");
    if (oneThingInput) oneThingInput.value = "";
  });
  bindClick("btn-advance-story", () => {
    const engine = getEngine();
    if (engine && engine.advanceStoryChapter) engine.advanceStoryChapter();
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
  bindClick("btn-balance-stats-tab", () => {
    const engine = getEngine();
    if (engine) engine.growFiveStatsBalanced();
  });
  bindClick("btn-new-day", () => {
    const engine = getEngine();
    if (engine) engine.nextDay();
  });
  bindClick("btn-new-day-tab", () => {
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
  });
  setActiveTab(activeTab);
  safeRun("initial-sync", sync);
})();
