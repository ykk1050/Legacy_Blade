// 대를 잇는 검: 3장(5~6대)의 카드·적·동행·원정 설정. data.js의 DATA에 덧붙인다. (게임과 tools/sim.js가 함께 쓴다)
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.DATA;

  Object.assign(D.CARDS, {
    gust:      { name: '돌개바람', cost: 1, type: 'atk', fx: [{ dmg: 3, times: 2 }, { draw: 1 }] },
    root:      { name: '뿌리 서기', cost: 1, type: 'def', fx: [{ block: 6 }, { weak: 1 }] },
    ember:     { name: '불씨 베기', cost: 1, type: 'atk', fx: [{ dmg: 6 }, { bleed: 2 }] },
    heirloom:  { name: '대물림', cost: 1, type: 'skill', fx: [{ str: 2 }, { draw: 1 }], exhaust: true },
    thousand:  { name: '천 번 베기', cost: 3, type: 'atk', fx: [{ dmg: 6, times: 5 }] },
    opengate:  { name: '열린 대문', cost: 1, type: 'def', fx: [{ block: 10 }, { heal: 2 }] },
    // 사당에서 닦는 선대의 검. 그 선대의 기질에 따라 정해진다.
    anc_first:  { name: '선대의 검 · 첫걸음', cost: 1, type: 'atk', fx: [{ dmg: 9 }, { block: 5 }], kind: '선대' },
    anc_sturdy: { name: '선대의 검 · 우직', cost: 1, type: 'def', fx: [{ block: 13 }], kind: '선대' },
    anc_swift:  { name: '선대의 검 · 날렵', cost: 0, type: 'skill', fx: [{ draw: 2 }], kind: '선대' },
    anc_grit:   { name: '선대의 검 · 끈기', cost: 1, type: 'atk', fx: [{ block: 7 }, { dmg: 7 }], kind: '선대' },
    anc_fierce: { name: '선대의 검 · 맹렬', cost: 1, type: 'atk', fx: [{ dmg: 8 }, { str: 1 }], kind: '선대' },
    anc_mend:   { name: '선대의 검 · 약손', cost: 1, type: 'skill', fx: [{ heal: 5 }, { block: 5 }], exhaust: true, kind: '선대' },
    anc_deep:   { name: '선대의 검 · 심안', cost: 0, type: 'skill', fx: [{ energy: 1 }, { draw: 1 }], kind: '선대' },
    ledger:    { name: '장부의 한 줄', cost: 0, type: 'skill', fx: [{ heal: 3 }, { draw: 1 }], kind: '마을' },
    bigpot:    { name: '가마솥 뒤집어쓰기', cost: 1, type: 'def', fx: [{ block: 10 }], kind: '마을' },
    formation: { name: '합격진', cost: 1, type: 'atk', fx: [{ block: 5 }, { dmg: 5 }, { draw: 1 }] },
    kinblade:  { name: '곁가지의 검', cost: 1, type: 'atk', fx: [{ dmg: 8, times: 2 }], kind: '인연' },
    houselaw:  { name: '가문의 법도', cost: 1, type: 'atk', fx: [{ dmg: 13 }, { block: 4 }], kind: '법도' },
    yeonbi3:   { name: '가전검법 · 삼연비', cost: 2, type: 'atk', fx: [{ dmg: 7, times: 4 }], kind: '가전' },
  });
  D.REWARD_POOL3 = D.REWARD_POOL2.concat(['gust', 'root', 'ember']);
  D.RARE_POOL3 = D.RARE_POOL.concat(['heirloom', 'thousand', 'opengate']);

  Object.assign(D.SPOUSES, {
    eunchae: { name: '고은채', house: '술도가', g: 'f', trait: 'sturdy', look: 'eunchae' },
    boreum:  { name: '탁보름', house: '목수집', g: 'f', trait: 'swift', look: 'boreum' },
    hansol:  { name: '지한솔', house: '말 기르는 집', g: 'm', trait: 'swift', look: 'hansol' },
    daesan:  { name: '우대산', house: '석수장이 집', g: 'm', trait: 'sturdy', look: 'daesan' },
  });

  Object.assign(D.TRAININGS, {
    shrine: { name: '사당에서 선대의 검 닦기', text: '선대 한 분을 골라 그 검을 익힌다', icon: 'bond' },
    ledger: { name: '낡은 외상 장부 읽기', text: "'장부의 한 줄'을 얻고, 최대 체력 +3", icon: 'skill' },
    pot:    { name: '부엌에서 가마솥 수련', text: "'가마솥 뒤집어쓰기'를 얻는다", icon: 'skill' },
    drill:  { name: '검당 아이들과 합격진', text: "'합격진'을 얻고, 최대 체력 +4", icon: 'def' },
  });
  D.SEASONS_G5 = [{ name: '봄', picks: ['shrine', 'inner', 'pot'] }, { name: '가을', picks: ['sword', 'ledger', 'copy'] }];
  D.SEASONS_G6 = [{ name: '봄', picks: ['shrine', 'drill', 'ledger'] }, { name: '가을', picks: ['sword', 'inner', 'copy'] }];

  // 동행: 원정에 한 사람을 데려간다.
  D.AIDS = {
    cook:   { text: '싸움이 끝날 때마다 체력 5 회복' },
    shield: { text: '싸움 첫 턴에 방어 8을 얻는다' },
    wolf:   { text: '적이 취약 2로 싸움을 시작한다' },
    pill:   { text: '싸움을 힘 +1로 시작한다' },
    kin:    { text: '싸움 첫 턴에 기 +1, 카드 1장 더 뽑기' },
  };
  D.COMPANY = { 5: [{ aid: 'cook', look: 'janggu' }, { aid: 'shield', look: 'gichan' }], 6: [{ aid: 'cook', look: 'jangbaek' }, { aid: 'shield', look: 'dalrae' }] };
  D.COOK_HEAL = 5;

  Object.assign(D.ENEMIES, {
    // 5대
    n_torch: { name: '무명회 횃불잡이', hp: 82, look: 'n_torch', bg: 'ash', say: '이름을 대라. 대는 대로 태워 주마.',
      moves: [{ bleed: 4, atk: 9 }, { atk: 16 }, { atk: 8, times: 2 }, { bleed: 3, block: 10 }] },
    n_scribe: { name: '무명회 먹칠꾼', hp: 78, look: 'n_scribe', bg: 'ash', say: '문패 좀 봅시다. 먹칠은 금방 끝나오. 아프지도 않고.',
      moves: [{ weak: 2, atk: 10 }, { vuln: 2, atk: 9 }, { atk: 17 }, { block: 12, atk: 8 }] },
    n_mask: { name: '무명객 사십칠호', hp: 86, look: 'n_mask', bg: 'ash', say: '나는 사십칠호요. 그대는 누구의 몇 대손이오. …그래서 무거운 거요, 그 검이.',
      moves: [{ atk: 16 }, { atk: 9, times: 2 }, { block: 12, atk: 10 }, { str: 2, atk: 8 }] },
    n_bell: { name: '요령잡이', hp: 90, look: 'n_bell', bg: 'ash', say: '방울 소리 들리오? 이름 하나 탈 때마다 한 번씩 흔드오. 오늘은 팔이 아프겠소.',
      moves: [{ str: 2, block: 12 }, { atk: 14 }, { atk: 7, times: 3 }, { weak: 2, atk: 10 }] },
    n_three: { name: '명부 사냥꾼 삼호', hp: 118, look: 'n_three', bg: 'ash', elite: true, say: '족보 냄새는 십 리 밖에서도 맡는다. 연가 것은 유난히 무 냄새가 나더군.',
      moves: [{ atk: 20 }, { vuln: 2, atk: 11 }, { atk: 8, times: 3 }, { str: 3, block: 16 }, { bleed: 4, atk: 12 }] },
    n_two: { name: '잿골 향주 이호', hp: 142, look: 'n_two', bg: 'ash', boss: true, phaseText: '이호가 화로를 뒤엎는다!',
      moves: [{ atk: 19 }, { bleed: 4, atk: 10 }, { atk: 9, times: 3 }, { str: 2, block: 16 }],
      phase2: [{ atk: 12, times: 2 }, { bleed: 5, atk: 11 }, { atk: 25 }, { str: 2, block: 12 }] },
    // 6대
    n_guard: { name: '무명각 위사', hp: 100, look: 'n_guard', bg: 'vault', say: '무명각은 이름 있는 자가 들어오는 곳이 아니다.',
      moves: [{ block: 16 }, { atk: 19 }, { block: 10, atk: 11 }, { weak: 2, atk: 10 }] },
    n_sickle: { name: '사슬낫 구호', hp: 86, look: 'n_sickle', bg: 'vault', say: '이름표가 길군. 여섯 대라. 감아서 당기기 좋겠어.',
      moves: [{ atk: 7, times: 3 }, { bleed: 4, atk: 9 }, { vuln: 2, atk: 9 }, { atk: 18 }] },
    n_drum: { name: '북잡이', hp: 94, look: 'n_drum', bg: 'vault', say: '북을 한 번 치면 한 사람이 번호를 받는다. 그대 번호도 정해 놨다.',
      moves: [{ str: 3, block: 8 }, { atk: 15 }, { atk: 9, times: 2 }, { atk: 6, times: 4 }] },
    n_old: { name: '늙은 무명객', hp: 90, look: 'n_old', bg: 'vault', say: '천검맹 때는 검패라도 줬지. 여기는 번호뿐이오. …그래도 밥은 주더이다.',
      moves: [{ atk: 17 }, { block: 13, atk: 10 }, { atk: 10, times: 2 }, { wait: true }] },
    n_one: { name: '부회주 일호', hp: 112, look: 'n_one', bg: 'vault', elite: true, say: '회주님 다음 자리지만, 이름은 회주님보다 먼저 버렸다. 이제 그대 차례다.',
      moves: [{ atk: 11, times: 2 }, { atk: 21 }, { str: 2, block: 15 }, { weak: 2, vuln: 2, atk: 10 }, { atk: 7, times: 4 }] },
    // 이름과 모습은 게임이 그 가문의 사정에 맞춰 바꿔 넣는다.
    rival: { name: '탈을 쓴 검객', hp: 116, look: 'n_mask', bg: 'vault',
      moves: [{ atk: 17 }, { atk: 8, times: 3 }, { block: 13, atk: 10 }, { str: 2, atk: 9 }] },
    mumyeong: { name: '회주 무명', hp: 152, look: 'mumyeong', bg: 'vault', boss: true, phaseText: '무명이 검집을 불 속에 던진다!',
      moves: [{ atk: 21 }, { atk: 10, times: 2 }, { weak: 2, atk: 13 }, { str: 2, block: 18 }],
      phase2: [{ atk: 9, times: 4 }, { atk: 26 }, { vuln: 2, bleed: 3, atk: 10 }, { str: 3, block: 12 }] },
  });

  Object.assign(D.EVENTS, {
    teller:   { opts: [{ maxHp: 4 }, { card: 'gust' }] },
    ferry:    { opts: [{ hp: -5, card: 'root' }, { heal: 8 }] },
    namepost: { opts: [{ hp: -4, maxHp: 5 }, { remove: 'guard' }] },
    rooster:  { opts: [{ hp: -7, rare: true }, { card: 'chicken', heal: 4 }] },
  });

  D.PLANS[5] = { bg: 'ash', pool: ['n_torch', 'n_scribe', 'n_mask', 'n_bell'], elite: 'n_three',
    stages: [{ fork: ['fight', 'fight'] }, { fork: ['event', 'fight'] }, { fork: ['rest', 'event'] }, { story: 'g5kin' },
      { fork: ['elite', 'fight'] }, { fork: ['rest', 'event'] }, { boss: 'n_two' }] };
  D.PLANS[6] = { bg: 'vault', pool: ['n_guard', 'n_sickle', 'n_drum', 'n_old'], elite: 'n_one',
    stages: [{ fork: ['fight', 'fight'] }, { fork: ['fight', 'event'] }, { story: 'g6kin' }, { fork: ['rest', 'event'] },
      { fork: ['elite', 'fight'] }, { fork: ['rest', 'event'] }, { boss: 'mumyeong' }] };

  if (!(typeof module !== 'undefined' && module.exports)) root.DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
