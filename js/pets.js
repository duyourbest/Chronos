const PET_BREEDS = [
  { id: "ragdoll_blue_bicolor", name: "블루 바이컬러 랙돌", family: "cat" },
  { id: "tiger_classic", name: "일반 호랑이", family: "bigcat" },
  { id: "tiger_white", name: "백호", family: "bigcat" },
  { id: "wolf_frost", name: "서리 늑대", family: "canine" },
  { id: "fox_ember", name: "잿불 여우", family: "canine" },
  { id: "lynx_moss", name: "이끼 스라소니", family: "cat" },
  { id: "hound_quartz", name: "석영 사냥개", family: "canine" },
  { id: "panther_void", name: "심연 흑표범", family: "bigcat" },
  { id: "shiba_amber", name: "호박 시바견", family: "canine" },
  { id: "stag_fawn", name: "숲결 사슴아기", family: "ungulate" },
  { id: "boar_bristle", name: "강철 멧돼지", family: "ungulate" },
  { id: "badger_cinder", name: "잿불 오소리", family: "mustelid" },
  { id: "otter_mist", name: "안개 수달", family: "mustelid" },
  { id: "lion_dawn", name: "새벽 갈기 사자", family: "bigcat" },
  { id: "drake_chronos", name: "크로노스 4족 드레이크", family: "drake" }
];

const PET_STAGES = [
  { stage: 1, vibe: "cute", label: "1단계(유아·귀염)", reqExp: 0 },
  { stage: 2, vibe: "cute", label: "2단계(성장·귀염)", reqExp: 50 },
  { stage: 3, vibe: "cool", label: "3단계(정예·멋짐)", reqExp: 120 },
  { stage: 4, vibe: "cool", label: "4단계(각성·멋짐)", reqExp: 220 }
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
    const nextStageInfo = PET_STAGES[curStage];
    return Number(petState.exp || 0) >= nextStageInfo.reqExp;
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
