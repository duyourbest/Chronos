const PET_BREEDS = [
  { id: "ragdoll_blue_bicolor", name: "블루 바이컬러 랙돌", personality: "응원형" },
  { id: "tiger_classic", name: "일반 호랑이", personality: "장난형" },
  { id: "tiger_white", name: "백호", personality: "조용형" },
  { id: "wolf_frost", name: "서리 늑대", personality: "조용형" },
  { id: "fox_ember", name: "잿불 여우", personality: "장난형" },
  { id: "lynx_moss", name: "이끼 스라소니", personality: "조용형" },
  { id: "hound_quartz", name: "석영 사냥개", personality: "응원형" },
  { id: "panther_void", name: "심연 흑표범", personality: "조용형" },
  { id: "shiba_amber", name: "호박 시바견", personality: "장난형" },
  { id: "stag_fawn", name: "숲결 사슴아기", personality: "응원형" },
  { id: "boar_bristle", name: "강철 멧돼지", personality: "응원형" },
  { id: "badger_cinder", name: "잿불 오소리", personality: "장난형" },
  { id: "otter_mist", name: "안개 수달", personality: "장난형" },
  { id: "lion_dawn", name: "새벽 갈기 사자", personality: "응원형" },
  { id: "drake_chronos", name: "크로노스 4족 드레이크", personality: "조용형" }
];

const PET_STAGES = [
  { stage: 1, vibe: "cute", label: "1단계(유아·귀염)", reqExp: 0 },
  { stage: 2, vibe: "cute", label: "2단계(성장·귀염)", reqExp: 40 },
  { stage: 3, vibe: "cool", label: "3단계(정예·멋짐)", reqExp: 100 },
  { stage: 4, vibe: "cool", label: "4단계(각성·멋짐)", reqExp: 180 }
];

const PetCore = {
  getBreed(breedId) {
    return PET_BREEDS.find((p) => p.id === breedId) || PET_BREEDS[0];
  },

  getStageInfo(stage) {
    const s = Math.max(1, Math.min(4, Number(stage || 1)));
    return PET_STAGES[s - 1];
  },

  canEvolve(petState) {
    const curStage = Number(petState.stage || 1);
    if (curStage >= 4) return false;
    return Number(petState.exp || 0) >= PET_STAGES[curStage].reqExp;
  },

  evolve(petState) {
    if (!this.canEvolve(petState)) {
      return { evolved: false, pet: petState };
    }
    const nextStage = Math.min(4, Number(petState.stage || 1) + 1);
    return {
      evolved: true,
      pet: {
        ...petState,
        quadruped: true,
        stage: nextStage,
        vibe: this.getStageInfo(nextStage).vibe
      }
    };
  }
};
