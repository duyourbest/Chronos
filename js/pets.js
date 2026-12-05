const PET_STAGES = [
  { stage: 1, label: "1단계 유아기", sizePx: "32x32", reqExp: 0 },
  { stage: 2, label: "2단계 성장기", sizePx: "40x40", reqExp: 30 },
  { stage: 3, label: "3단계 숙련기", sizePx: "48x48", reqExp: 70 },
  { stage: 4, label: "4단계 수호성수", sizePx: "56x56", reqExp: 120 }
];

const PET_BREEDS = [
  { id: "ragdoll_blue_bicolor", no: "#01", name: "랙돌 블루바이컬러", grade: "R", personality: "다정함", statsTag: "멘탈·외모", skillName: "포근한 온기", skillDesc: "교감 시 호감도 안정과 멘탈 리듬 유지", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 2 },
  { id: "chronos_clock_cat", no: "#02", name: "크로노스 시계냥", grade: "SR", personality: "침착함", statsTag: "지력·커리어", skillName: "시간 되감기", skillDesc: "하루 첫 일반 퀘스트 에너지 0 소모", xpBonus: 0.08, coinBonus: 0, bossDmgBonus: 3 },
  { id: "dew_abyssinian_cat", no: "#03", name: "이슬 아비시니안", grade: "R", personality: "민첩함", statsTag: "체력·재력", skillName: "이슬 챙기기", skillDesc: "힘듦 컨디션으로 다음 날 넘길 때 간식 +1", xpBonus: 0.04, coinBonus: 1, bossDmgBonus: 2 },
  { id: "sunlit_corgi", no: "#04", name: "햇살 웰시코기", grade: "R", personality: "활기참", statsTag: "체력·외모", skillName: "산책 스텝", skillDesc: "출정 보스 피해 +3", xpBonus: 0.05, coinBonus: 1, bossDmgBonus: 3 },
  { id: "moon_shiba", no: "#05", name: "달빛 시바견", grade: "SR", personality: "의리있음", statsTag: "멘탈·커리어", skillName: "달밤의 수호", skillDesc: "퀘스트 XP +8%, 보스 피해 +4", xpBonus: 0.08, coinBonus: 0, bossDmgBonus: 4 },
  { id: "moss_terrier", no: "#06", name: "이끼 테리어", grade: "N", personality: "호기심", statsTag: "체력·지력", skillName: "풀숲 탐색", skillDesc: "보스 피해 +2", xpBonus: 0.03, coinBonus: 0, bossDmgBonus: 2 },
  { id: "amber_dachshund", no: "#07", name: "호박 닥스훈트", grade: "N", personality: "꾸준함", statsTag: "재력·체력", skillName: "땅굴 코인", skillDesc: "퀘스트 완료 시 코인 +1", xpBonus: 0.03, coinBonus: 1, bossDmgBonus: 1 },
  { id: "frost_samoyed", no: "#08", name: "서리 사모예드", grade: "SR", personality: "온화함", statsTag: "멘탈·외모", skillName: "백설 미소", skillDesc: "퀘스트 XP +10%, 보스 피해 +3", xpBonus: 0.1, coinBonus: 0, bossDmgBonus: 3 },
  { id: "cedar_hound", no: "#09", name: "삼나무 사냥개", grade: "R", personality: "집중력", statsTag: "커리어·지력", skillName: "추적 본능", skillDesc: "보스 피해 +4", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 4 },
  { id: "clover_lop", no: "#10", name: "클로버 롭이어", grade: "N", personality: "수줍음", statsTag: "외모·멘탈", skillName: "네잎 행운", skillDesc: "퀘스트 XP +4%", xpBonus: 0.04, coinBonus: 0, bossDmgBonus: 1 },
  { id: "star_maine_coon", no: "#11", name: "별빛 메인쿤", grade: "SSR", personality: "위엄있음", statsTag: "지력·커리어", skillName: "은하 일격", skillDesc: "퀘스트 XP +12%, 보스 피해 +6", xpBonus: 0.12, coinBonus: 1, bossDmgBonus: 6 },
  { id: "honey_golden", no: "#12", name: "꿀빛 골든리트리버", grade: "SR", personality: "충직함", statsTag: "체력·멘탈", skillName: "황금 동행", skillDesc: "퀘스트 XP +8%, 코인 +1, 보스 피해 +4", xpBonus: 0.08, coinBonus: 1, bossDmgBonus: 4 },
  { id: "breeze_whippet", no: "#13", name: "산들 휘핏", grade: "R", personality: "경쾌함", statsTag: "체력·커리어", skillName: "바람 가르기", skillDesc: "보스 피해 +3", xpBonus: 0.06, coinBonus: 0, bossDmgBonus: 3 },
  { id: "pebble_hedgehog", no: "#14", name: "조약돌 고슴도치", grade: "N", personality: "조용함", statsTag: "멘탈·재력", skillName: "둥근 방패", skillDesc: "보스 피해 +2", xpBonus: 0.03, coinBonus: 0, bossDmgBonus: 2 },
  { id: "dawn_fox_hound", no: "#15", name: "새벽 여우하운드", grade: "SSR", personality: "영리함", statsTag: "지력·재력", skillName: "여명의 통찰", skillDesc: "퀘스트 XP +12%, 코인 +1, 보스 피해 +5", xpBonus: 0.12, coinBonus: 1, bossDmgBonus: 5 }
];

const PetCore = {
  getBreed(breedId) {
    return PET_BREEDS.find((b) => b.id === breedId) || PET_BREEDS[0];
  },

  getStageInfo(stage) {
    const s = Math.max(1, Math.min(4, Number(stage || 1)));
    return PET_STAGES.find((st) => st.stage === s) || PET_STAGES[0];
  },

  summonFromPool(pityCount, ownedIds) {
    const curPity = Number(pityCount || 0) + 1;
    const isPityHit = curPity >= 10;
    let pool = PET_BREEDS;
    if (isPityHit) {
      const high = PET_BREEDS.filter((b) => b.grade === "SSR" || b.grade === "SR");
      if (high.length) pool = high;
    }
    const picked = pool[Math.floor(Math.random() * pool.length)] || PET_BREEDS[0];
    const owned = Array.isArray(ownedIds) ? ownedIds : [];
    const isDuplicate = owned.includes(picked.id);

    return {
      breed: picked,
      newPityCount: isPityHit ? 0 : curPity,
      isPityHit,
      isDuplicate,
      soulShardGain: isDuplicate ? 2 : 1,
      snackGain: isDuplicate ? 1 : 0
    };
  },

  evolve(petState) {
    const curStage = Number((petState && petState.stage) || 1);
    if (curStage >= 4) {
      return { evolved: false, pet: petState };
    }
    const nextStage = curStage + 1;
    const nextInfo = this.getStageInfo(nextStage);
    const curExp = Number((petState && petState.exp) || 0);
    if (curExp < nextInfo.reqExp) {
      return { evolved: false, pet: petState };
    }
    return {
      evolved: true,
      pet: {
        ...petState,
        stage: nextStage,
        sizePx: nextInfo.sizePx
      }
    };
  }
};
