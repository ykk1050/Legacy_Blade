// 대를 잇는 검: 식구들과 함께 보내는 일(인연). 한 계절에 세 가지 일을 하고, 수련과 섞어 고른다.
// data.js의 DATA에 덧붙인다. (게임과 tools/sim.js가 함께 쓴다)
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.DATA;

  D.SEASON_SLOTS = 3;   // 한 계절에 하는 일의 수
  D.KID_BONUS = 6;      // 두 번 넘게 함께한 아이가 검을 받으면 최대 체력에 더해진다

  Object.assign(D.CARDS, {
    rod:      { name: '낚싯대 후리기', cost: 1, type: 'atk', fx: [{ dmg: 6 }, { weak: 1 }], kind: '인연' },
    rooftop:  { name: '지붕 타는 발', cost: 1, type: 'def', fx: [{ block: 6 }, { draw: 1 }], kind: '인연' },
    gatekeep: { name: '대문 지키기', cost: 1, type: 'def', fx: [{ block: 9 }], kind: '인연' },
    promise:  { name: '약속', cost: 0, type: 'skill', fx: [{ heal: 4 }], exhaust: true, kind: '인연' },
    family:   { name: '식구들 생각', cost: 0, type: 'def', fx: [{ block: 4 }, { heal: 2 }], kind: '인연' },
  });

  // who: 그림에 나올 사람(p=선대, r=검을 받지 못한 동기). alt: 사정에 따라 이름이 바뀌는 경우.
  // fx: maxHp, card, remove, gu(구 노인과 인연), kid(그 아이와 보낸 시간)
  const C = (id) => "'" + D.CARDS[id].name + "'을 얻는다";
  D.BONDS = {
    // 1대
    g1_fish:   { name: '구 노인과 냇가 낚시', who: 'gu', text: C('rod'), fx: { card: 'rod', gu: 1 } },
    g1_haram:  { name: '하람에게 검 잡는 법 가르치기', who: 'haram', text: '최대 체력 +3', fx: { maxHp: 3, kid: 'haram' } },
    g1_roof:   { name: '소율과 지붕 고치기', who: 'soyul', text: C('rooftop'), fx: { card: 'rooftop', kid: 'soyul' } },
    g1_seok:   { name: '석과 대문 고치기', who: 'seok', text: C('gatekeep'), fx: { card: 'gatekeep', kid: 'seok' } },
    g1_night:  { name: '하람의 밤 수련 곁에 서기', who: 'haram', text: '최대 체력 +3', fx: { maxHp: 3, kid: 'haram' } },
    g1_market: { name: '소율과 장터 구경', who: 'soyul', text: C('promise'), fx: { card: 'promise', kid: 'soyul' } },
    g1_cake:   { name: '아이들과 떡 빚기', who: 'soyul', text: C('family'), fx: { card: 'family' } },
    g1_seok2:  { name: '석에게 대문을 맡기기', who: 'seok', text: '최대 체력 +3', fx: { maxHp: 3, kid: 'seok' } },
    g1_mae:    { name: '매향과 겨울 약 달이기', who: 'mae', text: '최대 체력 +4', fx: { maxHp: 4 } },
    // 2대
    g2_father: { name: '{P:과와} 마루에서 차 한 잔', nameAlt: '사당에서 {P}의 위패 앞에 앉기', alt: 'father', who: 'hero', text: '최대 체력 +4', fx: { maxHp: 4 } },
    g2_gu:     { name: '구 노인의 진짜 왕년 이야기', who: 'gu', text: "'받아치기'를 얻는다", fx: { card: 'counter' } },
    g2_sib:    { name: '남는 식구들과 마지막 저녁', who: 'sib', text: C('family'), fx: { card: 'family' } },
    // 3대
    g3_mae:    { name: '매향의 약방 일 돕기', who: 'maeOld', text: '최대 체력 +4', fx: { maxHp: 4 } },
    g3_seo1:   { name: '서랑과 냇가 낚시', who: 'seorang', text: C('rod'), fx: { card: 'rod' } },
    g3_parent: { name: '{PN:과와} 차 한 잔', nameAlt: '사당에서 {PN}의 검 닦기', alt: 'parent', who: 'p', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g3_seo2:   { name: '서랑의 방에 들르기', who: 'seorang', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g3_jang:   { name: '장칠과 장 보기', who: 'jangchil', text: C('promise'), fx: { card: 'promise' } },
    g3_mae2:   { name: '매향과 구 노인 무덤 풀 뽑기', who: 'maeOld', text: "덱에서 '베기' 1장을 덜어 낸다", fx: { remove: 'slash' } },
    // 4대
    g4_mae:    { name: '매향의 아흔아홉 번째 생일', who: 'maeOld', text: '최대 체력 +4', fx: { maxHp: 4 } },
    g4_parent: { name: '{PN:과와} 대문 앞에서', nameAlt: '사당에서 {PN}의 검 닦기', alt: 'parent', who: 'p', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g4_jang:   { name: '장순과 닭장 고치기', who: 'jangsun', text: "'닭 쫓던 발놀림'을 얻는다", fx: { card: 'chicken' } },
    g4_room:   { name: '서랑의 빈 방 치우기', who: 'seorang', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g4_mae2:   { name: '매향의 처방전 받아 적기', who: 'maeOld', text: C('promise'), fx: { card: 'promise' } },
    g4_gate:   { name: '삐걱거리는 대문 손보기', who: 'jangsun', text: C('gatekeep'), fx: { card: 'gatekeep' } },
    // 5대
    g5_r1:     { name: '{R:과와} 그을린 족보 말리기', who: 'r', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g5_gichan: { name: '기찬의 부러진 목검', who: 'gichan', text: C('family'), fx: { card: 'family' } },
    g5_parent: { name: '{PN:과와} 밤 마루에서', nameAlt: '사당에서 {PN}의 검 닦기', alt: 'parent', who: 'p', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g5_r2:     { name: '{R:과와} 지붕 기와 갈기', who: 'r', text: C('rooftop'), fx: { card: 'rooftop' } },
    g5_janggu: { name: '장구와 타지 않는 밥 짓기', who: 'janggu', text: C('promise'), fx: { card: 'promise' } },
    g5_mae:    { name: '매향의 약탕기 닦기', who: 'jangsun', text: '최대 체력 +4', fx: { maxHp: 4 } },
    // 6대
    g6_r:      { name: '{R}의 글방 들여다보기', nameAlt: '{R}의 빈 방 들여다보기', alt: 'rec', who: 'r', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g6_dalrae: { name: '달래와 목검 대련', who: 'dalrae', text: C('family'), fx: { card: 'family' } },
    g6_jangbaek: { name: '장백과 솥 없는 부엌', who: 'jangbaek', text: C('promise'), fx: { card: 'promise' } },
    g6_parent: { name: '{PN:과와} 사당 앞에서', nameAlt: '사당에서 {PN}의 검 닦기', alt: 'parent', who: 'p', text: '최대 체력 +3', fx: { maxHp: 3 } },
    g6_chicken: { name: "달아난 닭 '대장군' 쫓기", who: 'jangbaek', text: "'닭 쫓던 발놀림'을 얻는다", fx: { card: 'chicken' } },
    g6_wall:   { name: '무너진 담장 쌓기', who: 'dalrae', text: C('gatekeep'), fx: { card: 'gatekeep' } },
  };

  D.SEASONS[0].bonds = ['g1_fish', 'g1_haram', 'g1_roof'];
  D.SEASONS[1].bonds = ['g1_seok', 'g1_night', 'g1_market'];
  D.SEASONS[2].bonds = ['g1_cake', 'g1_seok2', 'g1_mae'];
  D.SEASON_G2.bonds = ['g2_father', 'g2_gu', 'g2_sib'];
  D.SEASONS_G3[0].bonds = ['g3_mae', 'g3_seo1', 'g3_parent'];
  D.SEASONS_G3[1].bonds = ['g3_seo2', 'g3_jang', 'g3_mae2'];
  D.SEASONS_G4[0].bonds = ['g4_mae', 'g4_parent', 'g4_jang'];
  D.SEASONS_G4[1].bonds = ['g4_room', 'g4_mae2', 'g4_gate'];
  D.SEASONS_G5[0].bonds = ['g5_r1', 'g5_gichan', 'g5_parent'];
  D.SEASONS_G5[1].bonds = ['g5_r2', 'g5_janggu', 'g5_mae'];
  D.SEASONS_G6[0].bonds = ['g6_r', 'g6_dalrae', 'g6_jangbaek'];
  D.SEASONS_G6[1].bonds = ['g6_parent', 'g6_chicken', 'g6_wall'];

  // 인연: 누구와 보낸 시간인가. 인물마다 쌓이고, 단계(BOND_EV)에 닿으면 그 사람과의 장면이 열린다(대사는 story5.js).
  D.BOND_WHO = {
    g1_fish: ['gu'], g1_haram: ['haram'], g1_roof: ['soyul'], g1_seok: ['seok'], g1_night: ['haram'], g1_market: ['soyul'],
    g1_cake: ['haram', 'soyul', 'seok'], g1_seok2: ['seok'], g1_mae: ['mae'], g2_gu: ['gu'], g2_father: ['par'], g2_sib: ['sibs'],
    g3_parent: ['par'], g4_parent: ['par'], g5_parent: ['par'], g6_parent: ['par'],
    g3_mae: ['mae'], g3_seo1: ['seorang'], g3_seo2: ['seorang'], g3_jang: ['jangchil'], g3_mae2: ['mae'],
    g4_mae: ['mae'], g4_jang: ['jangsun'], g4_room: ['seorang'], g4_mae2: ['mae'], g4_gate: ['jangsun'],
    g5_r1: ['rival'], g5_gichan: ['gichan'], g5_r2: ['rival'], g5_janggu: ['janggu'], g5_mae: ['jangsun'],
    g6_r: ['rival'], g6_dalrae: ['dalrae'], g6_jangbaek: ['jangbaek'], g6_chicken: ['jangbaek'], g6_wall: ['dalrae'],
  };
  D.TRAIN_WHO = { spar: ['gu'], drink: ['gu'], herb: ['mae'], seoSpar: ['seorang'] };
  D.BOND_NAME = { gu: '구 노인', haram: '하람', soyul: '소율', seok: '석', mae: '매향', seorang: '서랑', jangchil: '장칠', jangsun: '장순', gichan: '기찬', janggu: '장구', dalrae: '달래', jangbaek: '장백' };
  D.BOND_LABEL = ['정이 듦', '마음이 가는 사이', '속을 터놓는 사이', '깊은 정', '둘도 없는 정', '피보다 진한 정'];
  // 단계에 닿았을 때 얻는 것
  D.BOND_EV = {
    gu: { 2: { maxHp: 2 }, 3: { maxHp: 3 }, 4: { maxHp: 3 } }, haram: { 2: { maxHp: 2 }, 3: { maxHp: 3 } }, soyul: { 2: { maxHp: 2 }, 3: { maxHp: 3 } }, seok: { 2: { maxHp: 2 }, 3: { maxHp: 3 } },
    mae: { 2: { maxHp: 2 }, 3: { maxHp: 3 }, 4: { maxHp: 3 }, 5: { maxHp: 4 } }, seorang: { 2: { maxHp: 2 }, 3: { maxHp: 3 } }, jangsun: { 2: { maxHp: 2 }, 3: { maxHp: 3 } },
    rival: { 2: { maxHp: 2 }, 3: { maxHp: 3 } }, dalrae: { 2: { maxHp: 2 } }, jangbaek: { 2: { maxHp: 2 } },
  };

  // 장소: 일마다 어울리는 배경(없으면 집 마당). 사정이 달라 장면이 바뀌는 일은 뒤의 것을 쓴다.
  const TBG = { inner: 'falls', chicken: 'market', drink: 'market', herb: 'hill', copy: 'room', cook: 'kitchen', grave: 'grave', shrine: 'shrine', ledger: 'room', pot: 'kitchen' };
  for (const k of Object.keys(TBG)) if (D.TRAININGS[k]) D.TRAININGS[k].bg = TBG[k];
  const BBG = { g1_fish: 'stream', g1_roof: 'roof', g1_seok: 'door', g1_night: 'homenight', g1_market: 'market', g1_cake: 'kitchen', g1_seok2: 'door', g1_mae: 'kitchen',
    g2_father: ['home', 'shrine'], g2_sib: 'homenight', g3_mae: 'kitchen', g3_seo1: 'stream', g3_parent: ['home', 'shrine'], g3_seo2: 'room', g3_jang: 'market', g3_mae2: 'grave',
    g4_mae: 'room', g4_parent: ['door', 'shrine'], g4_room: 'room', g4_mae2: 'room', g4_gate: 'door', g5_parent: ['homenight', 'shrine'], g5_r2: 'roof', g5_janggu: 'kitchen', g5_mae: 'kitchen',
    g6_r: 'room', g6_jangbaek: 'kitchen', g6_parent: ['shrine', 'shrine'], g6_wall: 'wall' };
  for (const k of Object.keys(BBG)) { const v = BBG[k]; D.BONDS[k].bg = Array.isArray(v) ? v[0] : v; if (Array.isArray(v)) D.BONDS[k].bgAlt = v[1]; }

  // 한 계절에 세 가지 일을 하게 되면서 주인공이 강해진 만큼 적을 올린다. [체력 배수, 공격 배수]
  D.TUNE = { gwak: [1.13, 1.1] };
  for (const id of 'bandit doyun dojin chasers hobeop heukrang patrol lancer hunter monk yeomun seolyeon swordsman sisters guard dart danmok seorang seorangTorn baek n_torch n_scribe n_mask n_bell n_three n_two n_guard n_sickle n_drum n_old n_one rival mumyeong'.split(' ')) D.TUNE[id] = [1.1, 1.1];
  const BASE = {};
  D.applyTune = function (T) {
    for (const id of Object.keys(T)) {
      const e = D.ENEMIES[id]; if (!e) continue;
      if (!BASE[id]) BASE[id] = JSON.stringify({ hp: e.hp, moves: e.moves, phase2: e.phase2 });
      const b = JSON.parse(BASE[id]), h = T[id][0], a = T[id][1];
      const mv = (L) => L && L.map((m) => { const n = Object.assign({}, m); if (n.atk != null) n.atk = Math.max(1, Math.round(n.atk * a)); if (n.block != null) n.block = Math.round(n.block * a); return n; });
      e.hp = Math.round(b.hp * h); e.moves = mv(b.moves); if (b.phase2) e.phase2 = mv(b.phase2);
    }
  };
  D.applyTune(D.TUNE);

  if (!(typeof module !== 'undefined' && module.exports)) root.DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
