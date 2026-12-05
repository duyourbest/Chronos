(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  let activeTab = "quest";
  let selectedJournalKey = null;
  let goalRepeatDraft = true;
  let fieldNodeHitboxes = [];
  let homesteadSpotHitboxes = [];
  let bossHitbox = null;
  let petHitbox = null;
  let tabSpotHitbox = null;
  let floatingPopups = [];

  let rafId = null;
  let animRemainingFrames = 0;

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
  const skillTreeHeader = document.getElementById("skill-tree-header");
  const perkSlotListEl = document.getElementById("perk-slot-list");
  const skillTreeListEl = document.getElementById("skill-tree-list");
  const hudStatSheet = document.getElementById("hud-stat-sheet");
  const goalStatSelectEl = document.getElementById("goal-stat-select");
  const goalWeeklyInputEl = document.getElementById("goal-weekly-input");
  const goalWeeklyTargetEl = document.getElementById("goal-weekly-target");
  const goalDailyInputEl = document.getElementById("goal-daily-input");
  const goalDailyTargetEl = document.getElementById("goal-daily-target");
  const btnToggleGoalRepeatEl = document.getElementById("btn-toggle-goal-repeat");
  const statGoalsListEl = document.getElementById("stat-goals-list");
  const journalHistoryListEl = document.getElementById("journal-history-list");
  const hudJournalDetail = document.getElementById("hud-journal-detail");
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

  function addCanvasPopup(text, x, y, color = "#fff176") {
    floatingPopups.push({
      text,
      x,
      y,
      color,
      life: 28,
      maxLife: 28
    });
    triggerAnimLoop(32);
  }

  function renderFloatingPopups() {
    if (!ctx || !floatingPopups.length) return;
    const next = [];
    floatingPopups.forEach((p) => {
      const ratio = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ratio * 1.2));
      ctx.font = "bold 12px monospace";
      ctx.fillStyle = "#101317";
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();

      p.y -= 1.1;
      p.life -= 1;
      if (p.life > 0) next.push(p);
    });
    floatingPopups = next;
  }

  function stepAnimationLoop() {
    rafId = null;
    const engine = getEngine();
    const s = engine && engine.state ? engine.state : null;
    const engineActive = Boolean(
      s &&
        ((s.hitFlashTimer || 0) > 0 ||
          (s.petAnimTimer || 0) > 0 ||
          (s.bossDefeatTimer || 0) > 0 ||
          (s.bossSpawnTimer || 0) > 0 ||
          floatingPopups.length > 0)
    );

    if (animRemainingFrames > 0 || engineActive) {
      renderCanvas();
      if (animRemainingFrames > 0) animRemainingFrames -= 1;
      rafId = window.requestAnimationFrame(stepAnimationLoop);
    }
  }

  function triggerAnimLoop(frames = 36) {
    animRemainingFrames = Math.max(animRemainingFrames, frames);
    if (!rafId && typeof window !== "undefined" && window.requestAnimationFrame) {
      rafId = window.requestAnimationFrame(stepAnimationLoop);
    }
  }

  function localizeWorldCopy() {
    const exactPhraseMap = [
      ["저장 완료", "여정 저장 완료"],
      ["JSON 저장", "보관 파일 저장 완료"],
      ["TXT 저장", "일지 문서 저장 완료"],
      ["취소 완료", "직전 행동 되돌리기 완료"],
      ["리셋 완료", "처음부터 다시 시작 준비 완료"],
      ["반복 ON", "매일 반복 켜짐"],
      ["반복 OFF", "매일 반복 꺼짐"],
      ["원씽 입력", "오늘의 단 하나 적기"],
      ["새 퀘스트", "새 여정 목표"],
      ["퀘스트 완료", "목표 달성"],
      ["엘리트 완료", "강력 공략 달성"],
      ["실행 취소", "되돌리기"],
      ["다음 날", "다음 날로 넘기기"],
      ["물주기/파종", "씨앗 심고 물주기"],
      ["전체 수확", "익은 작물 거두기"],
      ["자원 채집", "주변 흔적 채집"],
      ["코치 변경", "길잡이 교체"],
      ["일지 저장", "여정 일지 남기기"],
      ["일지 TXT", "일지 문서 받기"],
      ["JSON 내보내기", "보관 파일 받기"],
      ["JSON 불러오기", "보관 파일 열기"],
      ["전체 초기화", "여정 초기화"]
    ];

    const replaceTokens = (str) => {
      let out = String(str || "");
      exactPhraseMap.forEach(([from, to]) => {
        if (out === from) out = to;
      });
      out = out
        .replace(/블루\s*바이컬러\s*랙돌|달빛\s*솜털\s*고양이|솜털\s*랙돌/g, "랙돌")
        .replace(/\bSSR\b/gi, "전설 등급")
        .replace(/\bSR\b/gi, "영웅 등급")
        .replace(/\bR\b/g, "희귀 등급")
        .replace(/\bJSON\b/gi, "보관 파일")
        .replace(/\bTXT\b/gi, "일지 문서")
        .replace(/\bDay\s*(\d+)/gi, "$1일차")
        .replace(/\bLv\.?\s*(\d+)/gi, "$1단계")
        .replace(/\bSP\b/g, "숙련 점수")
        .replace(/\bEN\b/g, "기력")
        .replace(/\bHP\b/g, "생명력")
        .replace(/\bXP\b/g, "경험치")
        .replace(/\bDMG\b/g, "피해")
        .replace(/\bWEAK\b/gi, "약점")
        .replace(/\bK\.O\.?\b/gi, "제압")
        .replace(/\bNEW\b/gi, "새로 합류")
        .replace(/\bPITY\b/gi, "소환 천장")
        .replace(/\bWASD\b/gi, "방향키")
        .replace(/\bhealth\b/gi, "체력")
        .replace(/\bbeauty\b/gi, "매력")
        .replace(/\bintellect\b/gi, "지혜")
        .replace(/\bcareer\b/gi, "커리어")
        .replace(/\bwealth\b/gi, "재물")
        .replace(/\bmental\b/gi, "멘탈")
        .replace(/\bcustom\b/gi, "자유");
      return out;
    };

    document.querySelectorAll("button, .tab-btn, label, .badge, .pill, .chip").forEach((el) => {
      if (el.id === "homestead-extra-controls" || el.closest("#homestead-extra-controls")) return;
      if (el.children.length === 0 && el.textContent) {
        const next = replaceTokens(el.textContent.trim());
        if (next && next !== el.textContent.trim()) {
          el.textContent = next;
        }
      }
      if (el.title) el.title = replaceTokens(el.title);
    });

    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((input) => {
      if (input.placeholder) {
        input.placeholder = replaceTokens(input.placeholder);
      }
    });
  }

  function syncGoalFormVisibilityForTab(tabName) {
    const isStatsTab = tabName === "stats";
    const goalTargets = [
      goalStatSelectEl,
      goalWeeklyInputEl,
      goalWeeklyTargetEl,
      goalDailyInputEl,
      goalDailyTargetEl,
      btnToggleGoalRepeatEl,
      statGoalsListEl,
      document.getElementById("btn-save-goal"),
      document.getElementById("btn-reset-goal"),
      document.getElementById("btn-delete-goal"),
      document.getElementById("new-quest-title"),
      document.getElementById("new-quest-stat"),
      document.getElementById("btn-add-quest")
    ];

    goalTargets.forEach((el) => {
      if (!el) return;
      const box = el.closest(".goal-editor-box, .quest-add-row, .form-row, .field-group") || el;
      box.style.display = isStatsTab ? "" : "none";
    });
  }

  function setActiveTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === "tab-panel-" + tabName);
    });
    syncGoalFormVisibilityForTab(tabName);
    if (canvas) {
      canvas.style.cursor = "pointer";
    }
  }

  function loadGoalFormForStat(statKey) {
    const engine = getEngine();
    if (!engine || !engine.state || !engine.state.statGoals) return;
    const g = engine.state.statGoals[statKey] || {
      weeklyGoal: "",
      dailyGoal: "",
      weeklyTarget: 3,
      dailyTarget: 1,
      repeat: true
    };
    if (goalWeeklyInputEl) goalWeeklyInputEl.value = g.weeklyGoal || "";
    if (goalWeeklyTargetEl) goalWeeklyTargetEl.value = String(Math.max(1, Number(g.weeklyTarget || 3)));
    if (goalDailyInputEl) goalDailyInputEl.value = g.dailyGoal || "";
    if (goalDailyTargetEl) goalDailyTargetEl.value = String(Math.max(1, Number(g.dailyTarget || 1)));
    goalRepeatDraft = g.repeat !== false;
    if (btnToggleGoalRepeatEl) {
      btnToggleGoalRepeatEl.textContent = goalRepeatDraft ? "매일 반복 켜짐" : "매일 반복 꺼짐";
      btnToggleGoalRepeatEl.classList.toggle("px-btn-accent", goalRepeatDraft);
    }
  }

  function renderStatGoals() {
    const engine = getEngine();
    if (!statGoalsListEl || !engine || !engine.state) return;
    const s = engine.state;
    const goals = s.statGoals || {};
    const deltaMap = s.weeklyStatDelta || {};
    statGoalsListEl.innerHTML = "";

    ALL_STAT_KEYS.forEach((statKey) => {
      const g = goals[statKey] || {
        weeklyGoal: "",
        dailyGoal: "",
        weeklyTarget: 3,
        dailyTarget: 1,
        repeat: true,
        dailyDone: 0,
        weeklyDone: 0
      };
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = goalStatSelectEl && goalStatSelectEl.value === statKey;
      btn.className = "quest-item" + (isSelected ? " is-selected" : "");
      const wText = g.weeklyGoal || "-";
      const dText = g.dailyGoal || "-";
      const dDone = Number(g.dailyDone || 0);
      const dTarget = Math.max(1, Number(g.dailyTarget || 1));
      const wDone = Number(g.weeklyDone || 0);
      const wTarget = Math.max(1, Number(g.weeklyTarget || 3));
      const gainVal = Number(deltaMap[statKey] || 0);
      const gainTag = gainVal > 0 ? " ▲+" + gainVal.toFixed(2) : "";
      const repTag = g.repeat !== false ? "매일 반복" : "한 번만";
      btn.textContent =
        "[" + STAT_LABELS[statKey] + gainTag + "] " +
        "오늘 " + dDone + "/" + dTarget + " " + dText +
        " · 주간 " + wDone + "/" + wTarget + " " + wText +
        " · " + repTag;
      btn.addEventListener("click", () => {
        if (goalStatSelectEl) goalStatSelectEl.value = statKey;
        loadGoalFormForStat(statKey);
        renderStatGoals();
      });
      statGoalsListEl.appendChild(btn);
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
      const g = s.statGoals && s.statGoals[q.stat];
      const countTag = g
        ? "오늘 " + Number(g.dailyDone || 0) + "/" + Math.max(1, Number(g.dailyTarget || 1)) +
          " · 주간 " + Number(g.weeklyDone || 0) + "/" + Math.max(1, Number(g.weeklyTarget || 3))
        : "";
      const weakTag = q.stat === weakKey ? " 보완" : "";
      const doneTag = q.done ? " ✔" : "";
      btn.textContent =
        (q.id === s.selectedQuestId ? "▶ " : "") +
        "[" + STAT_LABELS[q.stat] + weakTag + "] " +
        q.title +
        (countTag ? " · " + countTag : "") +
        doneTag;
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
        btn.textContent = "#" + plot.id + "\n빈 밭";
      } else if (ready) {
        btn.textContent = "#" + plot.id + "\n★거두기";
      } else {
        const dropTag = plot.wateredToday ? "·물줌" : "";
        btn.textContent = "#" + plot.id + "\n" + plot.daysGrown + "/" + plot.daysReq + "일" + dropTag;
      }
      btn.addEventListener("click", () => {
        safeRun("farmPlot", () => {
          if (ready) {
            engine.harvestCrops();
            addCanvasPopup("+수확 완료!", 90, 95, "#ffd54f");
          } else {
            engine.plantOrWaterFarm();
            addCanvasPopup("+돌봄 완료!", 90, 95, "#81d4fa");
          }
        });
        safeRun("sync", sync);
      });
      farmGridEl.appendChild(btn);
    });
  }

  function renderPerksAndSkills() {
    const engine = getEngine();
    if (!engine || !engine.state) return;
    const s = engine.state;
    const mod = engine.getBuildMod();

    if (perkSlotListEl) {
      perkSlotListEl.innerHTML = "";
      for (let i = 0; i < mod.slotLimit; i++) {
        const perkId = s.build.equippedPerks[i];
        const perk = perkId ? BuildCore.getPerk(perkId) : null;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quest-item" + (perk ? " is-selected" : "");
        btn.textContent = perk
          ? (i + 1) + "번 슬롯 · " + perk.name + " (" + perk.desc + ")"
          : (i + 1) + "번 슬롯 · 비어 있음";
        btn.addEventListener("click", () => {
          safeRun("togglePerkSlot", () => engine.togglePerkSlot(i));
          safeRun("sync", sync);
        });
        perkSlotListEl.appendChild(btn);
      }
    }

    if (skillTreeHeader) {
      skillTreeHeader.textContent = "기술 수련 · 남은 숙련 점수 " + s.skillPoints;
    }

    if (skillTreeListEl) {
      skillTreeListEl.innerHTML = "";
      SKILL_CATALOG.forEach((sk) => {
        const rank = Number((s.build.skillRanks && s.build.skillRanks[sk.id]) || 0);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quest-item" + (rank > 0 ? " is-selected" : "");
        btn.textContent = sk.name + " " + rank + "/" + sk.maxRank + "단계 · " + sk.desc;
        btn.addEventListener("click", () => {
          safeRun("unlockSkillById", () => engine.unlockSkillById(sk.id));
          safeRun("sync", sync);
        });
        skillTreeListEl.appendChild(btn);
      });
    }
  }

  function renderJournalReview() {
    const engine = getEngine();
    if (!engine) return;
    const entries = Object.entries(engine.journals || {}).sort((a, b) => {
      const na = Number(String(a[0]).replace(/\D/g, "")) || 0;
      const nb = Number(String(b[0]).replace(/\D/g, "")) || 0;
      return nb - na;
    });

    if (journalHistoryListEl) {
      journalHistoryListEl.innerHTML = "";
      if (!entries.length) {
        const empty = document.createElement("div");
        empty.className = "sub-note";
        empty.textContent = "아직 남긴 여정 일지가 없어";
        journalHistoryListEl.appendChild(empty);
      } else {
        if (!selectedJournalKey || !engine.journals[selectedJournalKey]) {
          selectedJournalKey = entries[0][0];
        }
        entries.forEach(([dayKey, content]) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quest-item" + (dayKey === selectedJournalKey ? " is-selected" : "");
          const preview = String(content).replace(/\n+/g, " ");
          btn.textContent = dayKey + " · " + (preview.length > 26 ? preview.slice(0, 26) + "…" : preview);
          btn.addEventListener("click", () => {
            selectedJournalKey = dayKey;
            renderJournalReview();
          });
          journalHistoryListEl.appendChild(btn);
        });
      }
    }

    if (hudJournalDetail) {
      hudJournalDetail.textContent =
        selectedJournalKey && engine.journals[selectedJournalKey]
          ? "[" + selectedJournalKey + "] " + engine.journals[selectedJournalKey]
          : "-";
    }
  }

  function ensureHomesteadControls() {
    const farmPanel = document.getElementById("tab-panel-farm");
    if (!farmPanel || document.getElementById("homestead-extra-controls")) return;

    const wrap = document.createElement("div");
    wrap.id = "homestead-extra-controls";
    wrap.className = "btn-grid-3 mt-6";
    wrap.innerHTML =
      '<button id="btn-care-livestock" type="button" class="px-btn">가축 돌봄</button>' +
      '<button id="btn-upgrade-station" type="button" class="px-btn">공방 정비</button>' +
      '<button id="btn-cook-dish" type="button" class="px-btn px-btn-accent">정성 요리</button>';

    const anchor = hudHomestead ? hudHomestead.parentElement : farmPanel;
    if (anchor) {
      anchor.appendChild(wrap);
    }

    bindClick("btn-care-livestock", () => {
      const engine = getEngine();
      if (engine && engine.careOrAddLivestock) {
        engine.careOrAddLivestock();
        addCanvasPopup("가축 돌봄!", 140, 120, "#ffe082");
      }
    });
    bindClick("btn-upgrade-station", () => {
      const engine = getEngine();
      if (engine && engine.cycleOrUpgradeStation) {
        engine.cycleOrUpgradeStation();
        addCanvasPopup("공방 정비!", 190, 120, "#90caf9");
      }
    });
    bindClick("btn-cook-dish", () => {
      const engine = getEngine();
      if (engine && engine.cookHomesteadDish) {
        engine.cookHomesteadDish();
        addCanvasPopup("정성 요리 완성!", 220, 120, "#ffcc80");
      }
    });
  }

  function ensureJournalRangeControls() {
    if (document.getElementById("journal-range-controls")) return;
    const anchor =
      journalHistoryListEl ||
      hudJournalDetail ||
      (journalInput ? journalInput.parentElement : null) ||
      document.getElementById("tab-panel-journal");
    if (!anchor) return;

    const wrap = document.createElement("div");
    wrap.id = "journal-range-controls";
    wrap.className = "journal-range-box mt-6";
    wrap.innerHTML =
      '<div class="sub-note">여정 일지 기간 내려받기 (예: 1 또는 1일차 ~ 7 또는 7일차)</div>' +
      '<div class="btn-grid-3 mt-4">' +
      '<input id="journal-range-start" type="text" class="px-input" placeholder="시작 일차 (예: 1)" />' +
      '<input id="journal-range-end" type="text" class="px-input" placeholder="종료 일차 (예: 7)" />' +
      '<button id="btn-export-journal-range" type="button" class="px-btn px-btn-accent">기간 일지 내려받기</button>' +
      "</div>";

    anchor.parentElement ? anchor.parentElement.insertBefore(wrap, anchor.nextSibling) : anchor.appendChild(wrap);

    bindClick("btn-export-journal-range", () => {
      const engine = getEngine();
      if (!engine || !engine.exportJournalRange) return;
      const startEl = document.getElementById("journal-range-start");
      const endEl = document.getElementById("journal-range-end");
      engine.exportJournalRange({
        start: startEl ? startEl.value : "",
        end: endEl ? endEl.value : ""
      });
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
    const coinCap = engine.getDailyCoinCap();
    const nodeCap = engine.getDailyNodeCap();
    const growth = engine.getGrowthSummary ? engine.getGrowthSummary() : {
      weeklyQuestCount: Number(s.weeklyQuestCount || 0),
      weeklyGoalTargetSum: 25,
      weeklyStatGainTotal: 0,
      totalHarvestCount: Number(s.totalHarvestCount || 0),
      plantedPlots: 0,
      livestockCount: 1,
      stationTotalLv: 5,
      petStage: s.pet.stage,
      petOwnedCount: 1,
      codexCount: (s.codex || []).length
    };
    const mReport = engine.getMonthlyReport ? engine.getMonthlyReport() : {
      month: Number(s.monthNum || 1),
      monthlyQuestCount: Number(s.monthlyQuestCount || 0),
      monthlyStatGainTotal: 0,
      topStatLabel: "체력",
      topStatGain: 0,
      totalHarvestCount: growth.totalHarvestCount,
      stationTotalLv: growth.stationTotalLv,
      petStage: growth.petStage,
      codexCount: growth.codexCount,
      lastSnapshot: null
    };
    const chapter =
      typeof WorldEvents !== "undefined"
        ? WorldEvents.getChapter(s.monthNum || m.id)
        : { month: m.id, season: m.season || "", mapName: m.name, branchA: "A", branchB: "B" };
    const storyArc = engine.getStoryArc ? engine.getStoryArc(s.monthNum || m.id) : { title: m.name, premise: "" };
    const chosenBranch = (s.world && s.world.chosenBranches && s.world.chosenBranches[chapter.month]) || "아직 선택 전";
    const avg = STAT_KEYS.reduce((a, k) => a + Number(s.stats[k] || 0), 0) / STAT_KEYS.length;
    const heroStage = FormulaCore.getAppearanceStage(avg);

    let strongestKey = STAT_KEYS[0];
    STAT_KEYS.forEach((k) => {
      if (Number(s.stats[k] || 0) > Number(s.stats[strongestKey] || 0)) {
        strongestKey = k;
      }
    });

    if (hudMap) hudMap.textContent = chapter.month + "월의 여정 · " + s.dayCount + "일차";
    if (hudLv) hudLv.textContent = s.level + "단계 · 경험치 " + s.xp + "/" + reqXp;
    if (hudEnergy) hudEnergy.textContent = "기력 " + s.energy + "/" + s.maxEnergy;
    if (hudCoin) hudCoin.textContent = "금화 " + s.coins + " · 별빛 모래 " + (s.starlightSand || 0);
    if (hudWater) hudWater.textContent = "물뿌리개 " + s.waterCans;

    if (hudStory) {
      hudStory.textContent =
        storyArc.title + " · 진척 " + (s.chapterProgress || 0) + "% · 오늘의 단 하나: " + (s.oneThing || "아직 정하지 않음");
    }

    if (hudRule) {
      hudRule.textContent =
        "이번 주 " + growth.weeklyQuestCount + "/" + growth.weeklyGoalTargetSum + "회" +
        " · 이번 달 " + mReport.monthlyQuestCount + "회 (성장 +" + mReport.monthlyStatGainTotal.toFixed(2) + ")" +
        " · 오늘 " + s.dailyDoneCount + "/" + spec.minQuestsForDay + "회" +
        " · 연속 " + s.streakDays + "일" +
        " · 오늘 금화 " + s.dailyCoinsEarned + "/" + coinCap;
    }

    if (hudQuestPreview && selectedQ) {
      const prev = engine.getQuestPreview ? engine.getQuestPreview(selectedQ, false) : { xp: 10, coin: 1, dmg: 12, isWeak: false };
      const g = (s.statGoals && s.statGoals[selectedQ.stat]) || {};
      const wGain = Number((s.weeklyStatDelta && s.weeklyStatDelta[selectedQ.stat]) || 0);
      const countSummary =
        "오늘 " + Number(g.dailyDone || 0) + "/" + Math.max(1, Number(g.dailyTarget || 1)) +
        " · 주간 " + Number(g.weeklyDone || 0) + "/" + Math.max(1, Number(g.weeklyTarget || 3)) +
        (wGain > 0 ? " (주간 성장 +" + wGain.toFixed(2) + ")" : "");
      hudQuestPreview.textContent =
        "[" + STAT_LABELS[selectedQ.stat] + "] " + countSummary +
        " · 경험치 +" + prev.xp + " · 금화 +" + prev.coin + " · 군주 피해 -" + prev.dmg +
        (prev.isWeak ? " · 약점 공략 가능" : "");
    }

    if (hudBoss) {
      const hpPct = Math.round(Math.max(0, s.boss.hp / s.boss.maxHp) * 100);
      const curStreak = Number(s.bossStreak || 0);
      const bestStreak = Math.max(curStreak, Number(s.bestBossStreak || 0));
      hudBoss.textContent =
        s.boss.name + " · 생명력 " + s.boss.hp + "/" + s.boss.maxHp + " (" + hpPct + "%) · " + s.boss.phase + "국면" +
        (curStreak > 0 ? " · 연속 제압 " + curStreak + "회" : "") +
        (bestStreak > 0 ? " · 최고 기록 " + bestStreak + "회" : "");
    }

    if (hudNodes) {
      hudNodes.textContent = "필드 흔적 " + s.resourceNodes.length + "곳 · 채집 " + s.dailyNodesHarvested + "/" + nodeCap + "회";
    }

    if (hudPetBox) {
      const ownedCount = (s.pet.ownedIds || [s.pet.breedId]).length;
      const petName = engine.formatPetDisplayName
        ? engine.formatPetDisplayName(pet)
        : pet.name;
      const petGrade = engine.formatPetGradeLabel
        ? engine.formatPetGradeLabel(pet.grade)
        : pet.grade;
      hudPetBox.textContent =
        petName + " (" + petGrade + ") · " + s.pet.stage + "단계 · 성장 " + s.pet.exp + "/" + stageInfo.reqExp +
        " · 친밀도 " + (s.pet.affection || 50) + " · 포만감 " + (s.pet.hunger || 70) +
        " · 소환 천장 " + (s.pet.pityCount || 0) + "/10 · 영혼 조각 " + (s.pet.soulShards || 0) + " · 동반자 " + ownedCount + "/15종";
    }

    if (hudHomestead) {
      const h = s.homestead || {};
      const animals = Array.isArray(h.livestock) ? h.livestock : [];
      const stLv = h.stationLevels || {};
      const resText = Object.entries(s.resources || {}).length
        ? Object.entries(s.resources).map(([k, v]) => k + " " + v + "개").join(" · ")
        : "보관함 비어 있음";

      hudHomestead.textContent =
        "누적 수확 " + growth.totalHarvestCount + "회 · 밭 " + growth.plantedPlots + "/6칸" +
        " · 가축 " + animals.length + "/3마리 · 공방 합계 " + growth.stationTotalLv + "단계" +
        " · 도감 " + growth.codexCount + "종" +
        " · 선택 분기 " + chosenBranch +
        " · 요리 " + (stLv.kitchen || 1) + "단계" +
        " · 대장 " + (stLv.forge || 1) + "단계" +
        " · 연금 " + (stLv.alchemy || 1) + "단계" +
        " · 봉제 " + (stLv.tailor || 1) + "단계" +
        " · 서재 " + (stLv.study || 1) + "단계" +
        (h.dishBuffActive ? " · 정성 요리 효과 적용 중" : "") +
        " · 보유 자원: " + resText;
    }

    if (hudStatSheet) {
      const deltaMap = s.weeklyStatDelta || {};
      const statLines = ALL_STAT_KEYS.map((k) => {
        const val = Number(s.stats[k] || 0);
        const stg = FormulaCore.getAppearanceStage(val);
        const wGain = Number(deltaMap[k] || 0);
        const tag = k === weakKey ? " [보완]" : k === strongestKey ? " [주력]" : "";
        const gainStr = wGain > 0 ? "(+" + wGain.toFixed(2) + ")" : "";
        return STAT_LABELS[k] + tag + " " + val.toFixed(2) + gainStr + " · " + stg + "단계";
      });
      const prevMonthTag = mReport.lastSnapshot
        ? " · 지난 달 " + mReport.lastSnapshot.month + "월(" + mReport.lastSnapshot.questsDone + "회 달성, 성장 +" + Number(mReport.lastSnapshot.statGain || 0).toFixed(2) + ")"
        : "";
      const bestStreakVal = Math.max(
        Number(mReport.bestBossStreak || 0),
        Number(s.bestBossStreak || 0)
      );
      const streakSummary =
        " · 현재 연승 " + Number(s.bossStreak || 0) + "회 / 최고 연승 " + bestStreakVal + "회";
      const gradeBadge = mReport.grade ? "[" + mReport.grade + "등급] " : "";
      const gradeMsg = mReport.gradeMessage ? "\n" + mReport.gradeMessage : "";
      hudStatSheet.textContent =
        "[월간 결산 · " + mReport.month + "월 " + gradeBadge + (mReport.gradeTitle || "") + "] 목표 달성 " + mReport.monthlyQuestCount + "회 · 누적 성장 +" + mReport.monthlyStatGainTotal.toFixed(2) +
        " · 가장 많이 자란 능력 " + mReport.topStatLabel + "(+" + mReport.topStatGain.toFixed(2) + ")" + streakSummary + prevMonthTag + gradeMsg + "\n" +
        "오늘의 단 하나: " + (s.oneThing || "아직 정하지 않음") +
        " · 주간 달성 " + growth.weeklyQuestCount + "/" + growth.weeklyGoalTargetSum + "회" +
        " · 주간 성장 +" + growth.weeklyStatGainTotal.toFixed(2) +
        " · 거점 합계 " + growth.stationTotalLv + "단계 · 도감 " + growth.codexCount + "종\n" +
        "평균 능력 " + avg.toFixed(2) + " · 외형 " + heroStage + "단계 · 기운 " + aura + " · 숙련 점수 " + s.skillPoints + "\n" +
        statLines.join(" · ");
    }

    if (logStrip) logStrip.textContent = s.log;

    ["good", "normal", "hard"].forEach((c) => {
      const btn = document.getElementById("cond-" + c);
      if (btn) btn.classList.toggle("is-active", s.condition === c);
    });

    syncGoalFormVisibilityForTab(activeTab);
    renderQuests();
    renderFarm();
    renderPerksAndSkills();
    if (activeTab === "stats") {
      renderStatGoals();
    }
    renderJournalReview();
    localizeWorldCopy();
  }

  function drawSceneBadge(text, bgColor) {
    ctx.fillStyle = "rgba(12, 17, 15, 0.82)";
    ctx.fillRect(8, 8, Math.min(canvas.width - 16, text.length * 8 + 16), 20);
    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, Math.min(canvas.width - 16, text.length * 8 + 16), 20);
    ctx.fillStyle = "#f2f5f3";
    ctx.font = "bold 11px monospace";
    ctx.fillText(text, 14, 22);
  }

  function drawCharacterPose(x, y, w, h, stage, roleLabel, accentColor, dashOffsetX) {
    const ox = dashOffsetX || 0;
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(ctx, "hero", x + ox, y, w, h, accentColor, roleLabel);
      return;
    }
    ctx.fillStyle = accentColor;
    ctx.fillRect(x + ox + 6, y + 6, w - 12, h - 12);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + ox + 6, y + 6, w - 12, h - 12);
  }

  function drawPetCompanion(x, y, w, h, stage, animTimer) {
    const hop = animTimer > 0 ? -Math.abs(Math.sin(animTimer * 0.45)) * 12 : 0;
    const color = stage >= 3 ? "#d4af37" : "#90caf9";
    if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
      AssetRegistry.drawSlot(ctx, "pets", x, y + hop, w, h, color, animTimer > 0 ? "반가움" : stage + "단계");
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(x + 8, y + hop + 10, w - 16, h - 14);
      ctx.strokeStyle = "#101317";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 8, y + hop + 10, w - 16, h - 14);
    }
    if (animTimer > 0) {
      ctx.fillStyle = "#ff80ab";
      ctx.font = "bold 11px monospace";
      ctx.fillText("반가움", x + w * 0.25, y + hop - 4);
    }
  }

  function renderPokeMapBackdrop(s, m, cols, rows, tileW, tileH) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isBorder = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        const isPath = r === 5 && c >= 1 && c <= cols - 2;
        if (isBorder) {
          ctx.fillStyle = "#1a2820";
        } else if (isPath) {
          ctx.fillStyle = "#5c4b32";
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? m.themeColor : "#1f2e25";
        }
        ctx.fillRect(c * tileW, r * tileH, tileW, tileH);
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.strokeRect(c * tileW, r * tileH, tileW, tileH);
      }
    }
  }

  function renderMonsterFieldScene(s, m, cols, rows, tileW, tileH, heroStage) {
    fieldNodeHitboxes = [];
    homesteadSpotHitboxes = [];
    bossHitbox = null;
    petHitbox = null;
    tabSpotHitbox = null;

    renderPokeMapBackdrop(s, m, cols, rows, tileW, tileH);

    const mCount = Number(s.monthlyQuestCount || 0);
    const streak = Number(s.bossStreak || 0);
    const streakTag = streak > 0 ? " · 연속 제압 " + streak + "회" : "";
    drawSceneBadge(
      m.name + " · 이번 달 " + mCount + "회 달성 · " + s.boss.name + " " + s.boss.hp + "/" + s.boss.maxHp + streakTag,
      "#e55353"
    );

    s.resourceNodes.forEach((node) => {
      const nx = node.x * tileW;
      const ny = node.y * tileH;
      if (typeof AssetRegistry !== "undefined" && AssetRegistry.drawSlot) {
        AssetRegistry.drawSlot(ctx, "crops", nx, ny, tileW, tileH, "#57a773", node.item);
      }
      fieldNodeHitboxes.push({
        id: node.id,
        x: nx - 6,
        y: ny - 6,
        w: tileW + 12,
        h: tileH + 12
      });
    });

    const hitTimer = s.hitFlashTimer || 0;
    const progress = hitTimer > 0 ? Math.sin((hitTimer / 10) * Math.PI) : 0;
    const shakeX = hitTimer > 0 ? Math.sin(hitTimer * 2.4) * 6 : 0;
    const dashOffsetX = Math.round(progress * 28);

    const bossX = 11.2 * tileW + shakeX;
    const bossY = 2.6 * tileH;
    const bossW = tileW * 1.6;
    const bossH = tileH * 1.6;
    const hpRatio = Math.max(0, Math.min(1, s.boss.hp / s.boss.maxHp));

    ctx.fillStyle = hitTimer > 0 ? "#ffd54f" : "#9c3434";
    ctx.fillRect(bossX, bossY, bossW, bossH);
    ctx.strokeStyle = hitTimer > 0 ? "#ffffff" : "#101317";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bossX, bossY, bossW, bossH);

    ctx.fillStyle = "#1a1414";
    ctx.fillRect(bossX - 8, bossY - 14, bossW + 16, 8);
    ctx.fillStyle = hpRatio > 0.35 ? "#ef5350" : "#ff9800";
    ctx.fillRect(bossX - 8, bossY - 14, Math.round((bossW + 16) * hpRatio), 8);

    ctx.fillStyle = "#ffe0e0";
    ctx.font = "bold 10px monospace";
    ctx.fillText(s.boss.phase + "국면 · " + s.boss.hp + "/" + s.boss.maxHp, bossX - 8, bossY + bossH + 13);

    if (hitTimer > 0 && s.lastHitDmg > 0) {
      const floatY = bossY - 18 - Math.round((10 - hitTimer) * 1.6);
      ctx.fillStyle = "#fff176";
      ctx.font = "bold 14px monospace";
      ctx.fillText("-" + s.lastHitDmg, bossX + 8, floatY);
    }

    if ((s.bossDefeatTimer || 0) > 0) {
      const kStreak = Number(s.bossStreak || 1);
      ctx.save();
      ctx.fillStyle = "rgba(255, 213, 79, 0.28)";
      ctx.fillRect(bossX - 10, bossY - 10, bossW + 20, bossH + 20);
      ctx.strokeStyle = "#ffd54f";
      ctx.lineWidth = 3;
      ctx.strokeRect(bossX - 10, bossY - 10, bossW + 20, bossH + 20);
      ctx.fillStyle = "#fff59d";
      ctx.font = "bold 12px monospace";
      ctx.fillText("제압! 연속 " + kStreak + "회", bossX - 18, bossY - 22);
      ctx.restore();
    } else if ((s.bossSpawnTimer || 0) > 0) {
      ctx.save();
      ctx.strokeStyle = "#ff8a65";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bossX - 6, bossY - 6, bossW + 12, bossH + 12);
      ctx.fillStyle = "#ffccbc";
      ctx.font = "bold 11px monospace";
      ctx.fillText("새 군주 출현!", bossX - 10, bossY - 20);
      ctx.restore();
    }

    bossHitbox = {
      x: bossX - 10,
      y: bossY - 18,
      w: bossW + 20,
      h: bossH + 36
    };

    const px = s.x * tileW;
    const py = s.y * tileH;
    drawCharacterPose(px, py, tileW, tileH, heroStage, heroStage + "단계", "#4f86c6", dashOffsetX);

    const petX = Math.max(0, s.x - 1) * tileW;
    const petY = py + 4;
    drawPetCompanion(petX, petY, tileW, tileH - 4, s.pet.stage, s.petAnimTimer);
    petHitbox = { x: petX - 4, y: petY - 8, w: tileW + 8, h: tileH + 8 };
  }

  function renderHomesteadScene(s, cols, rows, tileW, tileH, heroStage) {
    const engine = getEngine();
    fieldNodeHitboxes = [];
    homesteadSpotHitboxes = [];
    bossHitbox = null;
    tabSpotHitbox = null;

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

    const growth = engine && engine.getGrowthSummary ? engine.getGrowthSummary() : {
      totalHarvestCount: Number(s.totalHarvestCount || 0),
      stationTotalLv: 5,
      codexCount: (s.codex || []).length
    };
    drawSceneBadge(
      "거점 · 누적 수확 " + growth.totalHarvestCount + "회 · 공방 " + growth.stationTotalLv + "단계 · 도감 " + growth.codexCount + "종",
      "#66bb6a"
    );

    s.farmPlots.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = (1.1 + col * 1.5) * tileW;
      const by = (2.6 + row * 1.6) * tileH;
      const isReady = Boolean(p.cropName && p.daysGrown >= p.daysReq);
      ctx.fillStyle = !p.cropName ? "#4e3b2a" : isReady ? "#f9a825" : "#43a047";
      ctx.fillRect(bx, by, tileW * 1.1, tileH * 1.1);
      ctx.strokeStyle = isReady ? "#fff59d" : "#1b261c";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, tileW * 1.1, tileH * 1.1);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.fillText(!p.cropName ? "빈 밭" : isReady ? "거두기" : p.daysGrown + "/" + p.daysReq + "일", bx + 4, by + 18);
    });

    homesteadSpotHitboxes.push({
      type: "farm",
      x: 0.6 * tileW,
      y: 2.0 * tileH,
      w: 4.0 * tileW,
      h: 5.6 * tileH
    });

    const oreX = 6.6 * tileW;
    const oreY = 2.2 * tileH;
    ctx.fillStyle = "#6d7b8d";
    ctx.fillRect(oreX, oreY, tileW * 1.3, tileH * 1.3);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(oreX, oreY, tileW * 1.3, tileH * 1.3);
    ctx.fillStyle = "#e0ecff";
    ctx.font = "bold 10px monospace";
    ctx.fillText("광맥", oreX + 6, oreY + tileH * 1.3 + 12);
    homesteadSpotHitboxes.push({
      type: "ore",
      x: oreX - 8,
      y: oreY - 8,
      w: tileW * 1.3 + 16,
      h: tileH * 1.3 + 22
    });

    const fishX = 11.2 * tileW;
    const fishY = 3.0 * tileH;
    ctx.fillStyle = "#9be7ff";
    ctx.font = "bold 10px monospace";
    ctx.fillText("낚시터", fishX + 10, fishY - 6);
    ctx.strokeStyle = "#81d4fa";
    ctx.strokeRect(fishX, fishY, tileW * 3.2, tileH * 5.5);
    homesteadSpotHitboxes.push({
      type: "fishing",
      x: fishX,
      y: fishY - 12,
      w: tileW * 3.2,
      h: tileH * 5.5 + 12
    });

    const charX = s.x * tileW;
    const charY = s.y * tileH;
    drawCharacterPose(charX, charY, tileW, tileH, heroStage, heroStage + "단계", "#66bb6a", 0);

    const petX = Math.max(0, s.x - 1) * tileW;
    const petY = charY + 4;
    drawPetCompanion(petX, petY, tileW, tileH - 4, s.pet.stage, s.petAnimTimer);
    petHitbox = { x: petX - 4, y: petY - 8, w: tileW + 8, h: tileH + 8 };
  }

  function renderPokeExplorationScene(
    s,
    m,
    cols,
    rows,
    tileW,
    tileH,
    heroStage,
    badgeText,
    badgeColor,
    accentColor,
    spotKind,
    spotLabel,
    spotCol = 10.5,
    spotRow = 4.0
  ) {
    fieldNodeHitboxes = [];
    homesteadSpotHitboxes = [];
    bossHitbox = null;

    renderPokeMapBackdrop(s, m, cols, rows, tileW, tileH);
    drawSceneBadge(badgeText, badgeColor);

    const spotX = spotCol * tileW;
    const spotY = spotRow * tileH;
    const spotW = tileW * 1.5;
    const spotH = tileH * 1.5;
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(spotX, spotY, spotW, spotH);
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(spotX, spotY, spotW, spotH);
    ctx.fillStyle = "#fff8e1";
    ctx.font = "bold 10px monospace";
    ctx.fillText(spotLabel, spotX + 3, spotY + spotH + 12);

    tabSpotHitbox = {
      kind: spotKind,
      x: spotX - 6,
      y: spotY - 6,
      w: spotW + 12,
      h: spotH + 20
    };

    const charX = s.x * tileW;
    const charY = s.y * tileH;
    drawCharacterPose(charX, charY, tileW, tileH, heroStage, heroStage + "단계", accentColor, 0);

    const petX = Math.max(0, s.x - 1) * tileW;
    const petY = charY + 4;
    drawPetCompanion(petX, petY, tileW, tileH - 4, s.pet.stage, s.petAnimTimer);
    petHitbox = { x: petX - 4, y: petY - 8, w: tileW + 8, h: tileH + 8 };
  }

  function triggerTabSpotAction(engine, spotKind) {
    if (!engine || !engine.state) return;
    const s = engine.state;
    if (spotKind === "stats") {
      engine.completeSelectedQuest(false);
    } else if (spotKind === "build") {
      const targetSkillId = (s.build && s.build.selectedSkillId) || (SKILL_CATALOG[0] && SKILL_CATALOG[0].id);
      if (targetSkillId) engine.unlockSkillById(targetSkillId);
    } else if (spotKind === "world") {
      engine.cycleCoach();
    } else if (spotKind === "journal") {
      const typed = journalInput ? String(journalInput.value || "").trim() : "";
      const summaryLine =
        typed ||
        s.dayCount + "일차 · 이번 주 " + Number(s.weeklyQuestCount || 0) + "회 · 이번 달 " + Number(s.monthlyQuestCount || 0) + "회 · " + s.log;
      engine.saveJournal(summaryLine);
      selectedJournalKey = s.dayCount + "일차";
      if (journalInput) journalInput.value = "";
    }
  }

  function triggerNearbyHomesteadInteraction(engine) {
    if (!engine || !engine.state || activeTab !== "farm") return;
    const s = engine.state;
    if (s.x <= 4 && s.y >= 2 && s.y <= 7) {
      engine.gatherFromSpot("farm");
    } else if (s.x >= 6 && s.x <= 8 && s.y >= 2 && s.y <= 4) {
      engine.gatherFromSpot("ore");
    } else if (s.x >= 11 && s.y >= 3) {
      engine.gatherFromSpot("fishing");
    }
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
    } else if (activeTab === "stats") {
      renderPokeExplorationScene(
        s,
        m,
        cols,
        rows,
        tileW,
        tileH,
        heroStage,
        m.name + " · 능력 단련 구역",
        "#4dd0e1",
        "#26a69a",
        "stats",
        "단련석",
        9.5,
        2.5
      );
    } else if (activeTab === "build") {
      renderPokeExplorationScene(
        s,
        m,
        cols,
        rows,
        tileW,
        tileH,
        heroStage,
        m.name + " · 기술 수련장 (숙련 점수 " + s.skillPoints + ")",
        "#ba68c8",
        "#ab47bc",
        "build",
        "기술비석",
        11.2,
        4.2
      );
    } else if (activeTab === "world") {
      renderPokeExplorationScene(
        s,
        m,
        cols,
        rows,
        tileW,
        tileH,
        heroStage,
        m.name + " · 여정 길잡이",
        "#ffb74d",
        "#ffa726",
        "world",
        "길잡이",
        8.5,
        6.2
      );
    } else if (activeTab === "journal") {
      renderPokeExplorationScene(
        s,
        m,
        cols,
        rows,
        tileW,
        tileH,
        heroStage,
        m.name + " · 모닥불 여정 일지",
        "#81c784",
        "#66bb6a",
        "journal",
        "기록대",
        10.8,
        5.5
      );
    } else {
      renderMonsterFieldScene(s, m, cols, rows, tileW, tileH, heroStage);
    }

    renderFloatingPopups();

    if (s.hitFlashTimer > 0) s.hitFlashTimer -= 1;
    if (s.petAnimTimer > 0) s.petAnimTimer -= 1;
    if (s.bossDefeatTimer > 0) s.bossDefeatTimer -= 1;
    if (s.bossSpawnTimer > 0) s.bossSpawnTimer -= 1;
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
    canvas.addEventListener("pointerdown", (ev) => {
      safeRun("canvas-pointerdown", () => {
        const engine = getEngine();
        if (!engine || !engine.state) return;
        const pt = getCanvasCoords(ev);

        if (isInsideBox(pt, petHitbox)) {
          engine.petPat();
          addCanvasPopup("쓰다듬기!", pt.x - 16, pt.y - 12, "#ff80ab");
          sync();
          return;
        }

        if (activeTab === "quest") {
          if (isInsideBox(pt, bossHitbox)) {
            const prevHp = engine.state.boss.hp;
            const prevStreak = Number(engine.state.bossStreak || 0);
            engine.completeSelectedQuest(false);
            const dealt = Math.max(0, prevHp - engine.state.boss.hp);
            const nowStreak = Number(engine.state.bossStreak || 0);
            if (nowStreak > prevStreak) {
              addCanvasPopup("제압! " + nowStreak + "연승!", pt.x - 24, pt.y - 16, "#ffd54f");
            } else {
              addCanvasPopup(dealt > 0 ? "-" + dealt + " 일격!" : "완료!", pt.x - 16, pt.y - 12, "#ff8a80");
            }
            sync();
            return;
          }
          const hitNode = fieldNodeHitboxes.find((b) => isInsideBox(pt, b));
          if (hitNode) {
            const idx = engine.state.resourceNodes.findIndex((n) => n.id === hitNode.id);
            if (idx > 0) {
              const [picked] = engine.state.resourceNodes.splice(idx, 1);
              engine.state.resourceNodes.unshift(picked);
            }
            engine.gatherResourceNode();
            addCanvasPopup("+채집!", pt.x - 10, pt.y - 10, "#a5d6a7");
            sync();
            return;
          }
          if (engine.state.resourceNodes.length > 0) {
            engine.gatherResourceNode();
            addCanvasPopup("+채집!", pt.x - 10, pt.y - 10, "#a5d6a7");
            sync();
          }
          return;
        }

        if (activeTab === "farm") {
          const hitSpot = homesteadSpotHitboxes.find((b) => isInsideBox(pt, b));
          if (hitSpot) {
            engine.gatherFromSpot(hitSpot.type);
            addCanvasPopup("+거점 활동!", pt.x - 16, pt.y - 10, "#fff59d");
            sync();
          }
          return;
        }

        if (isInsideBox(pt, tabSpotHitbox)) {
          triggerTabSpotAction(engine, tabSpotHitbox.kind);
          addCanvasPopup("+반응 완료!", pt.x - 16, pt.y - 10, "#80deea");
          sync();
        }
      });
    });
  }

  function sync() {
    renderHud();
    renderCanvas();
    const engine = getEngine();
    const s = engine && engine.state ? engine.state : null;
    if (
      s &&
      ((s.hitFlashTimer || 0) > 0 ||
        (s.petAnimTimer || 0) > 0 ||
        (s.bossDefeatTimer || 0) > 0 ||
        (s.bossSpawnTimer || 0) > 0 ||
        floatingPopups.length > 0)
    ) {
      triggerAnimLoop(36);
    }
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

  if (goalStatSelectEl) {
    goalStatSelectEl.addEventListener("change", () => {
      safeRun("goalStatSelect", () => {
        loadGoalFormForStat(goalStatSelectEl.value);
        renderStatGoals();
      });
    });
  }

  bindClick("btn-toggle-goal-repeat", () => {
    goalRepeatDraft = !goalRepeatDraft;
    if (btnToggleGoalRepeatEl) {
      btnToggleGoalRepeatEl.textContent = goalRepeatDraft ? "매일 반복 켜짐" : "매일 반복 꺼짐";
      btnToggleGoalRepeatEl.classList.toggle("px-btn-accent", goalRepeatDraft);
    }
  });

  bindClick("btn-save-goal", () => {
    const engine = getEngine();
    if (!engine) return;
    const statKey = goalStatSelectEl ? goalStatSelectEl.value : "health";
    const weeklyVal = goalWeeklyInputEl ? goalWeeklyInputEl.value : "";
    const weeklyTarget = goalWeeklyTargetEl ? Number(goalWeeklyTargetEl.value || 3) : 3;
    const dailyVal = goalDailyInputEl ? goalDailyInputEl.value : "";
    const dailyTarget = goalDailyTargetEl ? Number(goalDailyTargetEl.value || 1) : 1;
    engine.saveStatGoal(statKey, weeklyVal, dailyVal, goalRepeatDraft, weeklyTarget, dailyTarget);
  });

  bindClick("btn-reset-goal", () => {
    const engine = getEngine();
    if (!engine) return;
    const statKey = goalStatSelectEl ? goalStatSelectEl.value : "health";
    engine.resetStatGoal(statKey);
    loadGoalFormForStat(statKey);
  });

  bindClick("btn-delete-goal", () => {
    const engine = getEngine();
    if (!engine) return;
    const statKey = goalStatSelectEl ? goalStatSelectEl.value : "health";
    engine.deleteStatGoalOrSelected(statKey);
    loadGoalFormForStat(statKey);
  });

  bindClick("btn-save", () => {
    const engine = getEngine();
    if (!engine) return;
    engine.saveToStorage();
    engine.setLog("여정 저장 완료");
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
    if (!engine) return;
    const startEl = document.getElementById("journal-range-start");
    const endEl = document.getElementById("journal-range-end");
    const sVal = startEl ? String(startEl.value || "").trim() : "";
    const eVal = endEl ? String(endEl.value || "").trim() : "";
    if (sVal || eVal) {
      engine.exportJournalRange({ start: sVal, end: eVal });
    } else {
      engine.exportTxtJournal();
    }
  });
  bindClick("btn-export-txt-tab", () => {
    const engine = getEngine();
    if (!engine) return;
    const startEl = document.getElementById("journal-range-start");
    const endEl = document.getElementById("journal-range-end");
    const sVal = startEl ? String(startEl.value || "").trim() : "";
    const eVal = endEl ? String(endEl.value || "").trim() : "";
    if (sVal || eVal) {
      engine.exportJournalRange({ start: sVal, end: eVal });
    } else {
      engine.exportTxtJournal();
    }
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
    if (engine) {
      engine.completeSelectedQuest(false);
      addCanvasPopup("+목표 달성!", 140, 80, "#fff176");
    }
  });
  bindClick("btn-elite-quest", () => {
    const engine = getEngine();
    if (engine) {
      engine.completeSelectedQuest(true);
      addCanvasPopup("강력 공략!", 140, 80, "#ffab91");
    }
  });
  bindClick("btn-undo-quest", () => {
    const engine = getEngine();
    if (engine) engine.undoLastQuest();
  });
  bindClick("btn-new-day", () => {
    const engine = getEngine();
    if (engine) engine.nextDay();
  });

  bindClick("btn-plant-water", () => {
    const engine = getEngine();
    if (engine) {
      engine.plantOrWaterFarm();
      addCanvasPopup("+씨앗·물주기!", 90, 95, "#81d4fa");
    }
  });
  bindClick("btn-harvest-all", () => {
    const engine = getEngine();
    if (engine) {
      engine.harvestCrops();
      addCanvasPopup("★작물 수확!", 90, 95, "#ffd54f");
    }
  });
  bindClick("btn-gather-node", () => {
    const engine = getEngine();
    if (engine) {
      engine.gatherResourceNode();
      addCanvasPopup("+흔적 채집!", 120, 95, "#a5d6a7");
    }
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

  bindClick("btn-save-journal", () => {
    const engine = getEngine();
    if (!engine) return;
    const key = engine.state.dayCount + "일차";
    engine.saveJournal(journalInput ? journalInput.value : "");
    selectedJournalKey = key;
    if (journalInput) journalInput.value = "";
  });

  bindClick("pet-pat", () => {
    const engine = getEngine();
    if (!engine) return;
    if (engine.state.pet.snacks > 0 && engine.state.pet.hunger <= 55) {
      engine.feedPetSnack();
      addCanvasPopup("간식 냠냠!", 80, 120, "#ffcc80");
    } else {
      engine.petPat();
      addCanvasPopup("쓰다듬기!", 80, 120, "#ff80ab");
    }
  });
  bindClick("pet-cycle", () => {
    const engine = getEngine();
    if (engine) {
      engine.summonPetWithSand();
      addCanvasPopup("✨ 동반자 소환!", 110, 100, "#fff59d");
    }
  });
  bindClick("pet-evolve", () => {
    const engine = getEngine();
    if (engine) {
      engine.evolvePet();
      addCanvasPopup("★단계 성장!", 110, 100, "#ffd54f");
    }
  });

  bindClick("move-up", () => {
    const engine = getEngine();
    if (engine) {
      engine.move(0, -1);
      triggerNearbyHomesteadInteraction(engine);
    }
  });
  bindClick("move-down", () => {
    const engine = getEngine();
    if (engine) {
      engine.move(0, 1);
      triggerNearbyHomesteadInteraction(engine);
    }
  });
  bindClick("move-left", () => {
    const engine = getEngine();
    if (engine) {
      engine.move(-1, 0);
      triggerNearbyHomesteadInteraction(engine);
    }
  });
  bindClick("move-right", () => {
    const engine = getEngine();
    if (engine) {
      engine.move(1, 0);
      triggerNearbyHomesteadInteraction(engine);
    }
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
    triggerNearbyHomesteadInteraction(engine);
    safeRun("sync", sync);
  });

  safeRun("init", () => {
    const engine = getEngine();
    if (engine && engine.init) {
      engine.init();
    }
    ensureHomesteadControls();
    ensureJournalRangeControls();
    if (goalStatSelectEl) {
      loadGoalFormForStat(goalStatSelectEl.value || "health");
    }
    localizeWorldCopy();
  });
  setActiveTab(activeTab);
  safeRun("initial-sync", sync);
})();
