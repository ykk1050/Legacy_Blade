// 대를 잇는 검: 카드·적·후계자·수련 수치 (게임과 tools/sim.js가 함께 쓴다)
(function (root) {
  const VERSION = 'v1.006';

  // type: atk(공격) def(방어) skill(기술) curse(업)   kind: 원한/인연/가전 = 특별한 카드
  const CARDS = {
    slash:   { name: '베기', cost: 1, type: 'atk', fx: [{ dmg: 6 }] },
    guard:   { name: '막기', cost: 1, type: 'def', fx: [{ block: 5 }] },
    ilseom:  { name: '일섬', cost: 2, type: 'atk', fx: [{ dmg: 11 }, { vuln: 2 }] },
    twin:    { name: '쌍연참', cost: 1, type: 'atk', fx: [{ dmg: 4, times: 2 }] },
    pierce:  { name: '찌르기', cost: 1, type: 'atk', fx: [{ dmg: 5 }, { bleed: 3 }] },
    sweep:   { name: '휘몰아치기', cost: 2, type: 'atk', fx: [{ dmg: 16 }] },
    counter: { name: '받아치기', cost: 1, type: 'atk', fx: [{ block: 5 }, { dmg: 5 }] },
    quick:   { name: '질풍', cost: 0, type: 'atk', fx: [{ dmg: 4 }, { draw: 1 }] },
    heavy:   { name: '태산 내려찍기', cost: 3, type: 'atk', fx: [{ dmg: 28 }] },
    drain:   { name: '흡기참', cost: 2, type: 'atk', fx: [{ dmg: 9 }, { heal: 4 }] },
    breath:  { name: '운기조식', cost: 1, type: 'def', fx: [{ block: 7 }, { draw: 1 }] },
    iron:    { name: '철벽', cost: 2, type: 'def', fx: [{ block: 15 }] },
    feint:   { name: '허초', cost: 1, type: 'skill', fx: [{ weak: 2 }, { block: 4 }] },
    focus:   { name: '기합', cost: 1, type: 'skill', fx: [{ str: 2 }], exhaust: true },
    read:    { name: '수 읽기', cost: 0, type: 'skill', fx: [{ draw: 2 }], exhaust: true },
    flow:    { name: '물 흐르듯', cost: 0, type: 'skill', fx: [{ energy: 1 }, { draw: 1 }], exhaust: true },
    // 엉뚱한 마을 일에서 얻는 카드
    chicken: { name: '닭 쫓던 발놀림', cost: 0, type: 'def', fx: [{ block: 4 }, { draw: 1 }], kind: '마을' },
    drunk:   { name: '취권 흉내', cost: 1, type: 'atk', fx: [{ dmgRand: [4, 14] }], kind: '마을' },
    // 인연·원한·가전
    ladle:   { name: '국자 휘두르기', cost: 1, type: 'atk', fx: [{ dmg: 7 }, { block: 4 }], kind: '마을' },
    guest:   { name: '나그네의 검', cost: 1, type: 'atk', fx: [{ dmg: 8 }, { draw: 1 }] },
    ally:    { name: '식객의 한 수', cost: 0, type: 'atk', fx: [{ block: 6 }, { dmg: 6 }], exhaust: true, kind: '인연' },
    debt:    { name: '빚진 목숨', cost: 1, type: 'def', fx: [{ block: 11 }, { weak: 1 }], kind: '인연' },
    grudge:  { name: '원한의 일격', cost: 1, type: 'atk', fx: [{ dmg: 15 }, { addCard: 'karma' }], kind: '원한' },
    karma:   { name: '업', cost: 0, type: 'curse', fx: [], unplayable: true, endHurt: 2, kind: '원한' },
    yeonbi:  { name: '가전검법 · 연비', cost: 2, type: 'atk', fx: [{ dmg: 9, times: 2 }], kind: '가전' },
  };

  const STARTER = ['slash', 'slash', 'slash', 'slash', 'guard', 'guard', 'guard', 'guard', 'ilseom'];
  const REWARD_POOL = ['twin', 'pierce', 'sweep', 'counter', 'quick', 'heavy', 'drain', 'breath', 'iron', 'feint', 'focus', 'read', 'flow'];
  const ATTACK_POOL = ['twin', 'pierce', 'sweep', 'counter', 'quick', 'heavy', 'drain'];

  // 적: moves를 차례로 되풀이한다. phase2는 체력이 절반 아래로 내려가면 한 번 바뀐다.
  const ENEMIES = {
    // spar: true 는 대련. 져도 이야기가 이어지고 체력은 싸움 전으로 돌아온다.
    guSpar: { name: '구 노인 (대련)', hp: 40, look: 'gu', bg: 'home', spar: true,
      moves: [{ atk: 6 }, { block: 7 }, { atk: 4, times: 2 }, { str: 1, atk: 5 }] },
    yeom: { name: '나그네 검객 염호 (비무)', hp: 56, look: 'yeom', bg: 'road', spar: true,
      moves: [{ atk: 10 }, { block: 9, atk: 6 }, { atk: 6, times: 2 }, { weak: 2, atk: 7 }] },
    bandit: { name: '산적 털보 장삼', hp: 44, look: 'bandit', bg: 'road',
      moves: [{ atk: 10 }, { atk: 7, block: 6 }, { str: 2, block: 6 }, { atk: 12 }] },
    doyun: { name: '흑랑문 문지기 도윤', hp: 64, look: 'doyun', bg: 'gate',
      moves: [{ atk: 13 }, { block: 10, atk: 8 }, { atk: 7, times: 2 }, { vuln: 2, atk: 8 }] },
    gwak: { name: '부문주 곽창', hp: 133, look: 'gwak', bg: 'hall', boss: true,
      moves: [{ atk: 17 }, { atk: 9, times: 2 }, { str: 3, block: 14 }, { atk: 22 }, { weak: 2, atk: 11 }] },
    dojin: { name: '복수귀 도진', hp: 84, look: 'dojin', bg: 'road',
      moves: [{ atk: 15 }, { atk: 6, times: 3 }, { bleed: 4, atk: 10 }, { str: 2, block: 8 }] },
    chasers: { name: '흑랑문 추격대', hp: 72, look: 'chaser', bg: 'road',
      moves: [{ atk: 13 }, { block: 10, atk: 9 }, { atk: 7, times: 2 }] },
    hobeop: { name: '호법 철담', hp: 96, look: 'hobeop', bg: 'gate',
      moves: [{ block: 14, atk: 8 }, { atk: 20 }, { weak: 2, atk: 12 }, { atk: 10, times: 2 }] },
    heukrang: { name: '흑랑문주 흑랑', hp: 138, look: 'heukrang', bg: 'hall', boss: true,
      moves: [{ atk: 16 }, { vuln: 2, atk: 9 }, { atk: 9, times: 2 }, { str: 2, block: 14 }],
      phase2: [{ atk: 10, times: 2 }, { atk: 21 }, { bleed: 4, atk: 10 }, { str: 2, atk: 8 }] },
  };

  const HERO_HP = 64;
  const REST_HEAL = 0.35;      // 싸움 사이 회복 (최대 체력 비율)
  const REST_HEAL_MAE = 0.5;   // 매향과 인연이 있을 때

  const HEIRS = {
    haram: { name: '연하람', role: '맏딸', trait: 'sturdy', traitName: '우직',
      traitText: '최대 체력 +12', look: 'haram',
      desc: '말수가 적고, 한번 잡은 목검은 해가 져도 놓지 않는다.' },
    soyul: { name: '연소율', role: '둘째', trait: 'swift', traitName: '날렵',
      traitText: '싸움 첫 턴에 카드 2장 더 뽑기', look: 'soyul',
      desc: '수련은 빼먹어도, 담장 넘는 솜씨만큼은 가문 제일이다.' },
    seok: { name: '문석', role: '제자', trait: 'grit', traitName: '끈기',
      traitText: '매 턴 방어 3을 얻고 시작', look: 'seok',
      desc: '비 오던 날 대문 앞에 버려졌던 아이. 연가의 밥으로 컸다.' },
  };

  // 수련: 한 계절에 하나를 고른다.
  const TRAININGS = {
    sword:   { name: '새벽 검술 수련', text: '공격 카드 3장 중 1장을 익힌다', icon: 'atk' },
    inner:   { name: '폭포 아래 내공 수련', text: '최대 체력 +8', icon: 'def' },
    spar:    { name: '구 노인과 대련', text: "'받아치기'를 익히고 구 노인과 인연 +1", icon: 'bond' },
    chicken: { name: '마을 부탁: 도망친 닭 잡기', text: "'닭 쫓던 발놀림'을 얻는다", icon: 'skill' },
    drink:   { name: '주막 술 내기', text: "'취권 흉내'를 얻고 구 노인과 인연 +1", icon: 'bond' },
    herb:    { name: '매향과 약초 캐기', text: '싸움 사이 회복이 늘고, 체력 +4', icon: 'def' },
    copy:    { name: '낡은 비급 필사', text: "덱에서 '베기' 1장과 '막기' 1장을 덜어 낸다", icon: 'skill' },
  };
  const SEASONS = [
    { name: '봄', picks: ['sword', 'inner', 'chicken'] },
    { name: '여름', picks: ['spar', 'herb', 'drink'] },
    { name: '가을', picks: ['sword', 'copy', 'spar'] },
  ];
  const SEASON_G2 = { name: '겨울', picks: ['sword', 'inner', 'copy'] };

  const D = { VERSION, CARDS, STARTER, REWARD_POOL, ATTACK_POOL, ENEMIES, HERO_HP, REST_HEAL, REST_HEAL_MAE, HEIRS, TRAININGS, SEASONS, SEASON_G2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
