const PET_BREEDS = [
  {
    no: "01",
    id: "pumpkin_cheese_cat",
    name: "호박 치즈냥",
    grade: "N",
    statsTag: "친밀도↑ / 기민함 중",
    personality: "응원형",
    skillName: "활력 야옹",
    skillDesc: "퀘스트 XP +10% (20%)",
    xpBonus: 0.1,
    bossDmgBonus: 0,
    coinBonus: 0,
    line: "오늘도 한 걸음 내디뎠냥! 내가 옆에서 활력을 보태줄게."
  },
  {
    no: "02",
    id: "socks_tuxedo_cat",
    name: "양말 턱시도",
    grade: "N",
    statsTag: "기민함↑ / 행운 중",
    personality: "장난형",
    skillName: "재빠른 냥펀치",
    skillDesc: "주간 보스 추가 피해 +3 (25%)",
    xpBonus: 0,
    bossDmgBonus: 3,
    coinBonus: 0,
    line: "하얀 앞발로 탁! 방심한 틈을 노려 보스에게 한 방 먹였어."
  },
  {
    no: "03",
    id: "mist_russian_cat",
    name: "안개 러시안",
    grade: "N",
    statsTag: "친밀도↑ / 행운 중",
    personality: "조용형",
    skillName: "고요한 휴식",
    skillDesc: "잔여 에너지당 코인 +1",
    xpBonus: 0,
    bossDmgBonus: 0,
    coinBonus: 1,
    line: "...회색 안개 속에서도 조용히 숨을 고르면 맑아져."
  },
  {
    no: "04",
    id: "sprout_calico_cat",
    name: "새싹 삼색냥",
    grade: "N",
    statsTag: "행운↑ / 친밀도 중",
    personality: "응원형",
    skillName: "풀잎 물어오기",
    skillDesc: "일과 종료 시 씨앗/허브 드롭 (30%)",
    xpBonus: 0.05,
    bossDmgBonus: 1,
    coinBonus: 0,
    line: "싱그러운 풀잎을 물어왔어! 밭과 공방에 좋은 기운이 돌 거야."
  },
  {
    no: "05",
    id: "flame_siamese_cat",
    name: "불꽃 샴냥이",
    grade: "R",
    statsTag: "기민함↑↑ / 친밀도 중",
    personality: "장난형",
    skillName: "열정의 할퀴기",
    skillDesc: "체력·커리어 보스 피해 +5 (30%)",
    xpBonus: 0.05,
    bossDmgBonus: 5,
    coinBonus: 0,
    line: "뜨거운 불씨처럼 밀어붙이자! 오늘의 도전이 빛나고 있어."
  },
  {
    no: "06",
    id: "ink_scottish_cat",
    name: "잉크 스코티시",
    grade: "R",
    statsTag: "친밀도↑↑ / 행운 중",
    personality: "조용형",
    skillName: "지식의 책갈피",
    skillDesc: "지력 XP +15%, 책 조각 (25%)",
    xpBonus: 0.12,
    bossDmgBonus: 2,
    coinBonus: 0,
    line: "...조용히 책장을 넘기는 소리만으로도 머릿속이 정리돼."
  },
  {
    no: "07",
    id: "gold_persian_cat",
    name: "황금 페르시안",
    grade: "R",
    statsTag: "행운↑↑ / 기민함 중",
    personality: "응원형",
    skillName: "동전 냄새 맡기",
    skillDesc: "퀘스트 코인 +1 추가 (25%, 상한 내)",
    xpBonus: 0.05,
    bossDmgBonus: 2,
    coinBonus: 1,
    line: "반짝이는 성실함의 냄새가 나! 오늘 수고한 만큼 돌아올 거야."
  },
  {
    no: "08",
    id: "dew_abyssinian_cat",
    name: "이슬 아비시니안",
    grade: "R",
    statsTag: "기민함↑ / 친밀도↑",
    personality: "응원형",
    skillName: "치유의 가르랑",
    skillDesc: "'힘듦' 날 펫 간식 1개 (25%)",
    xpBonus: 0.08,
    bossDmgBonus: 2,
    coinBonus: 0,
    line: "힘든 날엔 무리하지 말고 가르랑~ 소리에 기대어 쉬어가."
  },
  {
    no: "09",
    id: "gear_bengal_cat",
    name: "톱니 뱅갈냥",
    grade: "R",
    statsTag: "기민함↑↑ / 행운 중",
    personality: "장난형",
    skillName: "태엽 가속",
    skillDesc: "정예 처치 시 광석/목재 2배 (25%)",
    xpBonus: 0.08,
    bossDmgBonus: 4,
    coinBonus: 1,
    line: "딸깍딸깍, 시계탑 태엽이 맞물린다! 리듬을 타면 빨라져!"
  },
  {
    no: "10",
    id: "galaxy_norwegian_cat",
    name: "은하수 노르웨이숲",
    grade: "SSR",
    statsTag: "친밀도↑↑↑ / 행운↑↑",
    personality: "조용형",
    skillName: "별빛 인도",
    skillDesc: "약점 스탯 XP +25%, 별빛 모래 +1 (30%)",
    xpBonus: 0.18,
    bossDmgBonus: 6,
    coinBonus: 1,
    line: "...은하수의 빛이 가장 약한 곳을 비춰 줄게. 천천히 가도 괜찮아."
  },
  {
    no: "11",
    id: "white_silver_kitsune_cat",
    name: "백은 구미호묘",
    grade: "SSR",
    statsTag: "기민함↑↑ / 친밀도↑↑↑",
    personality: "조용형",
    skillName: "시련 정화",
    skillDesc: "주간·챕터 보스 피해 +20% (35%)",
    xpBonus: 0.15,
    bossDmgBonus: 9,
    coinBonus: 1,
    line: "...백은의 꼬리가 미루기와 불안의 그림자를 감싸 정화한다."
  },
  {
    no: "12",
    id: "chronos_clock_cat",
    name: "크로노스 시계묘",
    grade: "SSR",
    statsTag: "행운↑↑↑ / 기민함↑↑",
    personality: "장난형",
    skillName: "시간 되감기",
    skillDesc: "1일 1회 퀘스트 에너지 0 출정",
    xpBonus: 0.18,
    bossDmgBonus: 8,
    coinBonus: 2,
    line: "째깍째깍! 오늘의 첫 번개 한 번쯤은 시간의 힘으로 공짜 출정!"
  },
  {
    no: "13",
    id: "ragdoll_blue_bicolor",
    name: "블루 바이컬러 랙돌",
    grade: "R→SSR연출",
    statsTag: "친밀도↑↑ / 행운↑",
    personality: "응원형",
    skillName: "구름 품",
    skillDesc: "XP +15%, 보스 피해 +4, 컨디션 부담 완화",
    xpBonus: 0.15,
    bossDmgBonus: 4,
    coinBonus: 1,
    line: "구름처럼 폭신하게 감싸 줄게. 네 페이스대로 가면 충분해!"
  },
  {
    no: "14",
    id: "tiger_classic",
    name: "일반 호랑이",
    grade: "R",
    statsTag: "기민함↑↑ / 친밀도↑",
    personality: "장난형",
    skillName: "맹호 돌격",
    skillDesc: "보스 피해 +7, 체력·커리어 XP +15%",
    xpBonus: 0.15,
    bossDmgBonus: 7,
    coinBonus: 1,
    line: "어흥! 4발로 계곡을 박차고 나간다! 오늘 목표는 우리가 접수!"
  },
  {
    no: "15",
    id: "tiger_white",
    name: "백호",
    grade: "SSR",
    statsTag: "기민함↑↑↑ / 친밀도↑↑ / 행운↑↑",
    personality: "조용형",
    skillName: "백호의 일격",
    skillDesc: "보스 피해 +12, 약점 XP +20%, 희귀 드롭",
    xpBonus: 0.2,
    bossDmgBonus: 12,
    coinBonus: 2,
    line: "...하얀 산군의 기운이 내려앉는다. 흔들리지 않는 걸음이 신수를 부른다."
  }
];

const PET_STAGES = [
  { stage: 1, sizePx: "32x32", vibe: "cute", label: "1단계(아기·4족)", reqExp: 0 },
  { stage: 2, sizePx: "32x32", vibe: "cute", label: "2단계(모험가·4족)", reqExp: 35 },
  { stage: 3, sizePx: "48x48", vibe: "cool", label: "3단계(정령수·4족)", reqExp: 90 },
  { stage: 4, sizePx: "48x48", vibe: "cool", label: "4단계(신수·4족)", reqExp: 170 }
];

const PetCore = {
  getBreed(breedId) {
    return PET_BREEDS.find((p) => p.id === breedId) || PET_BREEDS[12];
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
    const info = this.getStageInfo(nextStage);
    return {
      evolved: true,
      pet: {
        ...petState,
        quadruped: true,
        stage: nextStage,
        sizePx: info.sizePx,
        vibe: info.vibe
      }
    };
  },

  summonFromPool(pityCount, ownedIds, forceHigh = false) {
    const nextPity = Number(pityCount || 0) + 1;
    const isPityHit = nextPity >= 10 || forceHigh;

    let pool = PET_BREEDS;
    if (isPityHit) {
      const highPool = PET_BREEDS.filter(
        (p) => p.grade.includes("SSR") || p.grade === "R" || p.grade.includes("R→SSR")
      );
      pool = highPool.length ? highPool : PET_BREEDS;
    }

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const isDuplicate = Array.isArray(ownedIds) && ownedIds.includes(picked.id);

    return {
      breed: picked,
      isDuplicate,
      isPityHit,
      newPityCount: isPityHit ? 0 : nextPity,
      soulShardGain: isDuplicate ? 2 : 1,
      snackGain: isDuplicate ? 1 : 0
    };
  }
};
