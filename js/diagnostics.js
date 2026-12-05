const DiagnosticCore = {
  requiredGlobals: [
    "WORLD_MAPS",
    "getMapById",
    "ALL_STAT_KEYS",
    "STAT_KEYS",
    "STAT_LABELS",
    "STAT_SUBSKILLS",
    "FormulaCore",
    "PET_BREEDS",
    "PetCore",
    "SKILL_CATALOG",
    "PERK_CATALOG",
    "RELIC_CATALOG",
    "REAL_COUPON_SHOP",
    "BuildCore",
    "SEASON_CHAPTERS",
    "COACH_PERSONAS",
    "WorldEvents",
    "GameEngine"
  ],

  expectedButtonIds: [
    "btn-save",
    "btn-export-json",
    "btn-import-json",
    "btn-export-txt",
    "btn-reset",
    "btn-do-quest",
    "btn-elite-quest", 
    "btn-undo-quest",
    "btn-balance-stats",
    "btn-new-day",
    "btn-plant-water",
    "btn-harvest-all",
    "btn-gather-node",
    "btn-cycle-coach",
    "btn-branch-a",
    "btn-branch-b",
    "btn-invest-skill",
    "btn-cycle-perk",
    "btn-unlock-relic",
    "btn-cycle-coupon",
    "btn-buy-coupon",
    "btn-save-snapshot",
    "btn-next-month",
    "btn-save-journal",
    "pet-pat",
    "pet-cycle",
    "pet-evolve"
  ],

  runCheck() {
    const missingGlobals = this.requiredGlobals.filter(
      (name) => typeof window[name] === "undefined"
    );
    const missingButtons = this.expectedButtonIds.filter(
      (id) => !document.getElementById(id)
    );
    const scriptTags = Array.from(document.scripts).map((s) => ({
      src: s.getAttribute("src") || "(inline)",
      loaded: s.dataset ? s.dataset.diagStatus || "checked" : "checked"
    }));

    return {
      ok: missingGlobals.length === 0 && missingButtons.length === 0,
      missingGlobals,
      missingButtons,
      scriptCount: scriptTags.length,
      scriptTags
    };
  },

  formatSummary(report) {
    const gText = report.missingGlobals.length
      ? "누락 전역(" + report.missingGlobals.length + "): " + report.missingGlobals.join(", ")
      : "전역 객체(" + this.requiredGlobals.length + "종) 정상";
    const bText = report.missingButtons.length
      ? "누락 버튼(" + report.missingButtons.length + "): " + report.missingButtons.join(", ")
      : "주요 버튼(" + this.expectedButtonIds.length + "개) 정상";
    return "[JS 연결점검] " + gText + " | " + bText;
  }
};
