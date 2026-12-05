// 대를 잇는 검: 2장(3~4대)의 카드·적·혼인·원정 설정. data.js의 DATA에 덧붙인다. (게임과 tools/sim.js가 함께 쓴다)
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.DATA;

  Object.assign(D.CARDS, {
    chain:     { name: '연환세', cost: 2, type: 'atk', fx: [{ dmg: 5, times: 3 }] },
    vajra:     { name: '금강부동', cost: 2, type: 'def', fx: [{ block: 13 }, { str: 1 }] },
    crush:     { name: '파쇄', cost: 2, type: 'atk', fx: [{ dmg: 12 }, { weak: 2 }] },
    thunder:   { name: '낙뢰', cost: 2, type: 'atk', fx: [{ dmg: 13 }, { draw: 1 }] },
    bloodline: { name: '혈선', cost: 1, type: 'atk', fx: [{ dmg: 3 }, { bleed: 5 }] },
    trance:    { name: '무아지경', cost: 1, type: 'skill', fx: [{ energy: 2 }, { draw: 1 }], exhaust: true },
    afterimg:  { name: '잔영', cost: 0, type: 'atk', fx: [{ dmg: 3 }, { block: 3 }] },
    ironshirt: { name: '철포삼', cost: 1, type: 'def', fx: [{ block: 9 }] },
    revive:    { name: '회천', cost: 1, type: 'skill', fx: [{ heal: 7 }], exhaust: true },
    lid:       { name: '솥뚜껑 막기', cost: 1, type: 'def', fx: [{ block: 8 }, { dmg: 3 }], kind: '마을' },
    yeonbi2:   { name: '가전검법 · 쌍연비', cost: 2, type: 'atk', fx: [{ dmg: 8, times: 3 }], kind: '가전' },
    sever:     { name: '끊어 낸 정', cost: 1, type: 'atk', fx: [{ dmg: 12 }, { draw: 1 }], kind: '원한' },
    backsword: { name: '등 뒤의 검', cost: 0, type: 'atk', fx: [{ dmg: 8 }, { block: 8 }], exhaust: true, kind: '인연' },
  });
  D.REWARD_POOL2 = D.REWARD_POOL.concat(['afterimg', 'ironshirt', 'bloodline', 'crush', 'thunder']);
  D.RARE_POOL = ['chain', 'vajra', 'crush', 'thunder', 'trance', 'revive', 'bloodline'];

  D.TRAITS = {
    sturdy: { name: '우직', text: '최대 체력 +12' },
    swift:  { name: '날렵', text: '싸움 첫 턴에 카드 2장 더 뽑기' },
    grit:   { name: '끈기', text: '매 턴 방어 3을 얻고 시작' },
    fierce: { name: '맹렬', text: '싸움을 힘 +1로 시작' },
    mend:   { name: '약손', text: '싸움이 끝나면 체력 6 회복' },
    deep:   { name: '심안', text: '싸움 첫 턴에 기 +1' },
  };
  D.HEIRS.haram.g = 'f'; D.HEIRS.soyul.g = 'f'; D.HEIRS.seok.g = 'm';

  // g=배우자의 성별. 혼담은 주인공과 다른 성별에게서만 들어온다.
  D.SPOUSES = {
    eunseol: { name: '은설', house: '약방집', g: 'f', trait: 'mend', look: 'eunseol' },
    seorae:  { name: '윤서래', house: '차밭집', g: 'f', trait: 'deep', look: 'seorae' },
    arang:   { name: '진아랑', house: '활 만드는 집', g: 'f', trait: 'fierce', look: 'arang' },
    soha:    { name: '명소하', house: '지필묵 가게', g: 'f', trait: 'grit', look: 'soha' },
    dohyeon: { name: '강도현', house: '표국', g: 'm', trait: 'fierce', look: 'dohyeon' },
    iseo:    { name: '한이서', house: '서당 훈장댁', g: 'm', trait: 'deep', look: 'iseo' },
    cheolu:  { name: '모철우', house: '대장간', g: 'm', trait: 'grit', look: 'cheolu' },
    seonjae: { name: '남선재', house: '의원댁', g: 'm', trait: 'mend', look: 'seonjae' },
  };
  D.NAMES = ['가온', '도경', '서율', '은호', '지안', '해랑', '무영', '다온', '채운', '이든', '한결', '소담'];
  D.SURNAMES = ['문', '탁', '방', '구'];
  D.ROBES = [['#3f72b8', '#2b4f86'], ['#3d8f6a', '#2a664b'], ['#e0a03a', '#a86f22'], ['#8d8f9c', '#626472'], ['#b0563f', '#7d3a2a'], ['#5b8fb0', '#3d6480'], ['#7a5fb0', '#523f7e'], ['#4f9a94', '#366b66']];
  D.BLURBS = [
    '밥은 세 그릇을 먹고, 검은 남의 세 배를 휘두른다.',
    '울면서도 목검은 놓지 않는다. 울음이 그치면 더 세게 친다.',
    '수련 시간에 자주 사라진다. 찾아보면 지붕 위에서 구름을 보고 있다.',
    '한번 본 초식은 잊지 않는다. 대신 제 신발은 자주 잃어버린다.',
    '싸움이 나면 맨 먼저 말리고, 안 말려지면 맨 먼저 끝낸다.',
    '부엌에서 몰래 집어 먹다 들킨 횟수가 수련 횟수보다 많다.',
    '말이 없다. 대신 새벽마다 마당 쓰는 소리가 난다.',
    '지는 것을 못 견딘다. 그래서 지고 난 밤에는 불이 꺼지지 않는다.',
    '검보다 붓을 먼저 잡았다. 그래서 검 끝이 글씨처럼 반듯하다.',
  ];

  Object.assign(D.TRAININGS, {
    cook:    { name: '부엌에서 솥뚜껑 수련', text: "'솥뚜껑 막기'를 얻는다", icon: 'skill' },
    seoSpar: { name: '서랑과 대련', text: '귀한 초식 3장 중 1장을 익힌다', icon: 'atk' },
    grave:   { name: '구 노인 무덤에 술 한 잔', text: "'식객의 한 수'를 얻고, 최대 체력 +3", icon: 'bond' },
    teach:   { name: '검당 아이들 가르치기', text: "'수 읽기'를 얻고, 최대 체력 +5", icon: 'def' },
  });
  D.SEASONS_G3 = [{ name: '봄', picks: ['sword', 'inner', 'cook'] }, { name: '가을', picks: ['seoSpar', 'copy', 'grave'] }];
  D.SEASONS_G4 = [{ name: '봄', picks: ['sword', 'teach', 'cook'] }, { name: '가을', picks: ['copy', 'inner', 'grave'] }];

  Object.assign(D.ENEMIES, {
    // 3대
    patrol: { name: '천검맹 순찰조', hp: 70, look: 'patrol', bg: 'field', say: '검패를 보이시오. 없으면 검을 내려놓으시오.',
      moves: [{ atk: 13 }, { atk: 7, times: 2 }, { block: 10, atk: 9 }] },
    lancer: { name: '맹의 창수', hp: 78, look: 'lancer', bg: 'field', say: '이 길은 맹의 길이다. 통행패 없이는 못 지난다.',
      moves: [{ atk: 16 }, { block: 12, atk: 6 }, { atk: 9, times: 2 }, { vuln: 2, atk: 8 }] },
    hunter: { name: '현상금 사냥꾼', hp: 68, look: 'hunter', bg: 'field', say: '검패 안 낸 집 목에는 값이 붙는다더군. 미안하게 됐소.',
      moves: [{ bleed: 4, atk: 8 }, { atk: 15 }, { atk: 6, times: 3 }] },
    monk: { name: '파계승 무각', hp: 86, look: 'monk', bg: 'field', say: '맹이 절을 고쳐 준다 했네. 시주 삼아 한 대만 맞아 주게.',
      moves: [{ str: 2, block: 10 }, { atk: 13 }, { atk: 17 }, { weak: 2, atk: 9 }] },
    yeomun: { name: '검패 수거관 여문', hp: 106, look: 'yeomun', bg: 'field', elite: true, say: '오늘까지 걷은 검패가 삼백이오. 삼백하나째가 제 발로 왔군.',
      moves: [{ atk: 19 }, { weak: 2, atk: 11 }, { atk: 9, times: 3 }, { str: 3, block: 15 }] },
    seolyeon: { name: '지부장 설연', hp: 150, look: 'seolyeon', bg: 'peak', boss: true, phaseText: '설연이 검집을 버린다!',
      moves: [{ atk: 17 }, { block: 14, atk: 9 }, { atk: 8, times: 3 }, { vuln: 2, atk: 10 }],
      phase2: [{ str: 2, block: 10 }, { atk: 11, times: 2 }, { atk: 21 }, { bleed: 3, atk: 9 }] },
    // 4대
    swordsman: { name: '맹의 정예 검수', hp: 80, look: 'swordsman', bg: 'peak', say: '본산까지 올라온 자는 십 년 만이다.',
      moves: [{ atk: 15 }, { atk: 8, times: 2 }, { block: 11, atk: 9 }, { str: 2, atk: 7 }] },
    sisters: { name: '쌍검 자매', hp: 86, look: 'sisters', bg: 'peak', say: '언니, 내가 먼저. — 아니, 같이.',
      moves: [{ atk: 8, times: 2 }, { atk: 6, times: 3 }, { block: 12 }, { atk: 10, times: 2 }] },
    guard: { name: '철갑 위사', hp: 94, look: 'guard', bg: 'peak', say: '…',
      moves: [{ block: 14 }, { atk: 18 }, { block: 9, atk: 10 }, { weak: 2, atk: 9 }] },
    dart: { name: '암기꾼 홍', hp: 74, look: 'dart', bg: 'peak', say: '검객 양반, 등 뒤 조심하라는 말 못 들었소?',
      moves: [{ bleed: 4, atk: 7 }, { atk: 6, times: 3 }, { vuln: 2, atk: 8 }, { atk: 16 }] },
    danmok: { name: '부맹주 단목', hp: 112, look: 'danmok', bg: 'peak', elite: true, say: '맹주님을 뵙기 전에 내 검부터 넘어야 한다. 넘은 자는 아직 없다.',
      moves: [{ atk: 19 }, { atk: 10, times: 2 }, { str: 2, block: 14 }, { weak: 2, atk: 10 }, { atk: 7, times: 4 }] },
    seorang: { name: '천검맹 호법 서랑', hp: 112, look: 'seorang', bg: 'peak',
      moves: [{ atk: 16 }, { atk: 7, times: 3 }, { block: 12, atk: 9 }, { vuln: 2, atk: 10 }] },
    seorangTorn: { name: '서랑', hp: 96, look: 'seorang', bg: 'peak',
      moves: [{ atk: 14 }, { wait: true }, { atk: 8, times: 2 }, { wait: true }, { block: 10, atk: 9 }] },
    baek: { name: '맹주 백무극', hp: 154, look: 'baek', bg: 'peak', boss: true, phaseText: '백무극이 두 번째 검을 뽑는다!',
      moves: [{ atk: 20 }, { atk: 10, times: 2 }, { str: 2, block: 18 }, { weak: 2, atk: 12 }],
      phase2: [{ atk: 9, times: 3 }, { atk: 24 }, { vuln: 2, bleed: 3, atk: 9 }, { str: 2, block: 12 }] },
  });
  D.ENEMIES.heukrang.phaseText = '흑랑이 늑대 가죽을 벗어 던진다!';

  // 길 위의 사건. opts 두 개의 효과: hp(체력 변화), heal, maxHp, card(얻는 카드), rare(귀한 초식 고르기), remove(덜어 낼 카드)
  D.EVENTS = {
    pill:   { opts: [{ hp: -6, maxHp: 7 }, {}] },
    goat:   { opts: [{ card: 'chicken' }, { heal: 10 }] },
    shrine: { opts: [{ hp: -5, rare: true }, { remove: 'slash' }] },
    chess:  { opts: [{ hp: -4, card: 'read' }, { heal: 6 }] },
    inn2:   { opts: [{ heal: 14 }, { card: 'ladle' }] },
    cave:   { opts: [{ rare: true }, { maxHp: 5 }] },
  };

  // 원정 계획. fork=두 갈래 중 하나, story=정해진 장면, boss=마지막 싸움
  D.PLANS = {
    3: { bg: 'field', pool: ['patrol', 'lancer', 'hunter', 'monk'], elite: 'yeomun',
      stages: [{ fork: ['fight', 'fight'] }, { fork: ['fight', 'event'] }, { fork: ['event', 'rest'] }, { story: 'g3cross' },
        { fork: ['elite', 'fight'] }, { fork: ['rest', 'event'] }, { boss: 'seolyeon' }] },
    4: { bg: 'peak', pool: ['swordsman', 'sisters', 'guard', 'dart'], elite: 'danmok',
      stages: [{ fork: ['fight', 'fight'] }, { fork: ['event', 'fight'] }, { story: 'g4seo' }, { fork: ['rest', 'event'] },
        { fork: ['elite', 'fight'] }, { fork: ['rest', 'event'] }, { boss: 'baek' }] },
  };
  D.FIGHT_HEAL = 0.15;       // 2장: 싸움 뒤 회복
  D.FIGHT_HEAL_MAE = 0.25;
  D.CAMP_HEAL = 0.35;        // 쉼
  D.ELITE_HP = 5;            // 강적을 이기면 최대 체력

  if (!(typeof module !== 'undefined' && module.exports)) root.DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
