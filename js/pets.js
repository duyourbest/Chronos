var PET_BREEDS = [
  { id: "ragdoll_blue_bicolor", no: "01", name: "블루 랙돌 냥", grade: "SSR", personality: "다정한", statsTag: "멘탈·호감", skillName: "솜사탕 안심", skillDesc: "교감 호감도 회복 효율 상승", xpBonus: 0.08, coinBonus: 0, bossDmgBonus: 0 },
  { id: "chronos_clock_cat", no: "02", name: "태엽 시계 냥", grade: "SSR", personality: "영리한", statsTag: "EN절약·시간", skillName: "시간 되감기", skillDesc: "하루 첫 일반 퀘스트 에너지 0 소모", xpBonus: 0.06, coinBonus: 0, bossDmgBonus: 2 },
  { id: "dew_abyssinian_cat", no: "03", name: "이슬 아비시니안", grade: "SR", personality: "활기찬", statsTag: "간식·회복", skillName: "아침 이슬", skillDesc: "힘듦 컨디션 다음날 간식 +1", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 2 },
  { id: "sun_shiba_dog", no: "04", name: "햇살 시바견", grade: "SR", personality: "씩씩한", statsTag: "체력·전투", skillName: "꼬리 흔들기", skillDesc: "보스 공격 피해 +3", xpBonus: 0.04, coinBonus: 0, bossDmgBonus: 3 },
  { id: "moon_corgi_dog", no: "05", name: "달빛 웰시코기", grade: "SR", personality: "충직한", statsTag: "코인·탐험", skillName: "총총 걸음", skillDesc: "퀘스트 코인 획득 +1", xpBonus: 0.04, coinBonus: 1, bossDmgBonus: 0 },
  { id: "clover_lop_rabbit", no: "06", name: "클로버 롭토끼", grade: "R", personality: "온순한", statsTag: "성장·치유", skillName: "행운 깡총", skillDesc: "획득 XP +5%", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 0 },
  { id: "ember_red_fox", no: "07", name: "노을 붉은여우", grade: "SR", personality: "민첩한", statsTag: "커리어·기민", skillName: "여우불 섬광", skillDesc: "보스 공격 피해 +4", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 4 },
  { id: "frost_arctic_wolf", no: "08", name: "서리 설원늑대", grade: "SSR", personality: "침착한", statsTag: "집중·돌파", skillName: "서리 송곳니", skillDesc: "보스 공격 피해 +6, XP +5%", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 6 },
  { id: "honey_bear_cub", no: "09", name: "꿀단지 아기곰", grade: "SR", personality: "느긋한", statsTag: "저축·안정", skillName: "꿀단지 모으기", skillDesc: "코인 획득 +1, 보스 피해 +2", xpBonus: 0.03, coinBonus: 1, bossDmgBonus: 2 },
  { id: "wind_greyhound", no: "10", name: "바람 그레이하운드", grade: "R", personality: "쾌활한", statsTag: "속도·루틴", skillName: "순풍 질주", skillDesc: "획득 XP +6%", xpBonus: 0.06, coinBonus: 0, bossDmgBonus: 0 },
  { id: "star_chinchilla", no: "11", name: "별가루 친칠라", grade: "R", personality: "섬세한", statsTag: "멘탈·정돈", skillName: "은빛 털고르기", skillDesc: "획득 XP +5%", xpBonus: 0.05, coinBonus: 0, bossDmgBonus: 0 },
  { id: "sage_otter", no: "12", name: "물결 수달", grade: "R", personality: "장난기", statsTag: "재력·수집", skillName: "조약돌 저금", skillDesc: "코인 획득 +1", xpBonus: 0.02, coinBonus: 1, bossDmgBonus: 0 },
  { id: "moss_capybara", no: "13", name: "온천 카피바라", grade: "SR", personality: "태평한", statsTag: "회복·균형", skillName: "귤 얹기 평온", skillDesc: "획득 XP +7%, 보스 피해 +2", xpBonus: 0.07, coinBonus: 0, bossDmgBonus: 2 },
  { id: "dawn_mini_deer", no: "14", name: "새벽 아기사슴", grade: "SR", personality: "우아한", statsTag: "지력·사색", skillName: "이슬 발자국", skillDesc: "획득 XP +8%", xpBonus: 0.08, coinBonus: 0, bossDmgBonus: 1 },
  { id: "astral_celestial_lynx", no: "15", name: "은하 스라소니", grade: "SSR", personality: "신비로운", statsTag: "전능·성장", skillName: "성좌의 인도", skillDesc: "획득 XP +10%, 보스 피해 +5, 코인 +1", xpBonus: 0.1, coinBonus: 1, bossDmgBonus: 5 }
];

var PET_STAGES = [
  { stage: 1, label: "1단계 · 아기 4족", sizePx: "32x32", reqExp: 0 },
  { stage: 2, label: "2단계 · 성장 4족", sizePx: "40x40", reqExp: 30 },
  { stage: 3, label: "3단계 · 숙련 4족", sizePx: "48x48", reqExp: 70 },
  { stage: 4, label: "4단계 · 성수 4족", sizePx: "56x56", reqExp: 120 }
];

var PetCore = {
  getBreed(breedId) {
    return PET_BREEDS.find((b) => b.id === breedId) || PET_BREEDS[0];
  },

  getStageInfo(stage) {
    const s = Math.max(1, Math.min(4, Number(stage || 1)));
    return PET_STAGES.find((x) => x.stage === s) || PET_STAGES[0];
  },

  summonFromPool(currentPity, ownedIds) {
    const pity = Number(currentPity || 0) + 1;
    const isPityHit = pity >= 10;
    let pool = PET_BREEDS;

    if (isPityHit) {
      const highPool = PET_BREEDS.filter((b) => b.grade === "SSR" || b.grade === "SR");
      pool = highPool.length ? highPool : PET_BREEDS;
    }

    const picked = pool[Math.floor(Math.random() * pool.length)] || PET_BREEDS[0];
    const owned = Array.isArray(ownedIds) ? ownedIds : [];
    const isDuplicate = owned.includes(picked.id);

    return {
      breed: picked,
      newPityCount: isPityHit ? 0 : pity,
      isPityHit,
      isDuplicate,
      soulShardGain: isDuplicate ? 2 : 1,
      snackGain: isDuplicate ? 1 : 0
    };
  },

  evolve(petState) {
    const p = { ...petState };
    const curStage = Number(p.stage || 1);
    if (curStage >= 4) {
      return { evolved: false, pet: p };
    }
    const nextInfo = this.getStageInfo(curStage + 1);
    if (Number(p.exp || 0) < nextInfo.reqExp) {
      return { evolved: false, pet: p };
    }
    p.stage = nextInfo.stage;
    p.sizePx = nextInfo.sizePx;
    return { evolved: true, pet: p };
  }
};

if (typeof window !== "undefined") {
  window.PET_BREEDS = PET_BREEDS;
  window.PET_STAGES = PET_STAGES;
  window.PetCore = PetCore;
}
