// 대를 잇는 검: 도트 그림. 모두 코드로 직접 그린다(그림 파일 없음).
(function () {
  const OUT = '#15121d';
  const LOOKS = {
    hero:  { name: '연서진', robe: '#3f72b8', robe2: '#2b4f86', belt: '#e9dba6', hair: '#20242e', style: 'topknot', weapon: 'sword' },
    haram: { name: '연하람', robe: '#3d8f6a', robe2: '#2a664b', belt: '#e9dba6', hair: '#2b1d1a', style: 'pony', weapon: 'sword' },
    soyul: { name: '연소율', robe: '#e0a03a', robe2: '#a86f22', belt: '#7a3b2a', hair: '#3a2416', style: 'buns', weapon: 'sword' },
    seok:  { name: '문석', robe: '#8d8f9c', robe2: '#626472', belt: '#b33a3a', hair: '#1d1d24', style: 'band', band: '#b33a3a', weapon: 'sword' },
    gu:    { name: '구 노인', robe: '#8a6a45', robe2: '#5f4830', belt: '#3a2a1c', hair: '#e6e6ea', style: 'topknot', beard: true, weapon: 'staff', skin: '#e2b48c' },
    mae:   { name: '매향', robe: '#9a5fb0', robe2: '#6b3f7e', belt: '#f0d27a', hair: '#1f1a2a', style: 'long', weapon: 'none' },
    // 2장
    maeOld:   { name: '매향', robe: '#9a5fb0', robe2: '#6b3f7e', belt: '#f0d27a', hair: '#dcdce4', style: 'long', weapon: 'none', ally: true },
    jangchil: { name: '장칠', robe: '#7b5a3a', robe2: '#553c26', belt: '#e9dba6', hair: '#2a1c14', style: 'bald', weapon: 'none', skin: '#d9a57c', ally: true },
    jangsun:  { name: '장순', robe: '#a0703a', robe2: '#6f4c26', belt: '#e9dba6', hair: '#2a1c14', style: 'buns', weapon: 'none', skin: '#d9a57c', ally: true },
    seorang:  { name: '서랑', robe: '#3a3a4c', robe2: '#262634', belt: '#8a8fa8', hair: '#c8c8d4', style: 'pony', weapon: 'sword', fur: '#8a8fa8', ally: true },
    eunseol:  { name: '은설', robe: '#e6ecf2', robe2: '#b4c0cc', belt: '#5fa86e', hair: '#1f1a2a', style: 'long', weapon: 'none', ally: true },
    dohyeon:  { name: '강도현', robe: '#b0563f', robe2: '#7d3a2a', belt: '#2a2018', hair: '#20242e', style: 'band', band: '#e9dba6', weapon: 'none', ally: true },
    iseo:     { name: '한이서', robe: '#5b8fb0', robe2: '#3d6480', belt: '#f3efe2', hair: '#20242e', style: 'topknot', weapon: 'none', ally: true },
    seorae:   { name: '윤서래', robe: '#8a9a52', robe2: '#5f6c36', belt: '#f3efe2', hair: '#20242e', style: 'long', weapon: 'none', ally: true },
    arang:    { name: '진아랑', robe: '#9a4a3a', robe2: '#6c3228', belt: '#2a2018', hair: '#3a2416', style: 'pony', weapon: 'none', ally: true },
    soha:     { name: '명소하', robe: '#e8a894', robe2: '#c07c6a', belt: '#f3efe2', hair: '#1f1a2a', style: 'buns', weapon: 'none', ally: true },
    seonjae:  { name: '남선재', robe: '#8aa678', robe2: '#5f7852', belt: '#2a2018', hair: '#3a2416', style: 'long', weapon: 'none', ally: true },
    cheolu:   { name: '모철우', robe: '#5a5a62', robe2: '#3c3c44', belt: '#c98a3a', hair: '#2a1c14', style: 'bald', weapon: 'none', skin: '#d9a57c', beard: true, ally: true },
    patrol:   { name: '순찰조', robe: '#dfe6f2', robe2: '#aab6cc', belt: '#3f72b8', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    lancer:   { name: '창수', robe: '#dfe6f2', robe2: '#aab6cc', belt: '#3f72b8', hair: '#15151c', style: 'band', band: '#3f72b8', weapon: 'spear', angry: true },
    hunter:   { name: '사냥꾼', robe: '#6a5a4a', robe2: '#4a3e32', belt: '#b33a3a', hair: '#2a1c14', style: 'hat', weapon: 'saber', beard: true, angry: true },
    monk:     { name: '무각', robe: '#c98a3a', robe2: '#94622a', belt: '#5a3e24', hair: '#15151c', style: 'bald', weapon: 'club', skin: '#d9a57c', angry: true },
    yeomun:   { name: '여문', robe: '#dfe6f2', robe2: '#aab6cc', belt: '#e2b84a', hair: '#15151c', style: 'topknot', weapon: 'saber', beard: true, angry: true },
    seolyeon: { name: '설연', robe: '#f3f6fb', robe2: '#c2cee0', belt: '#3f72b8', hair: '#1f1a2a', style: 'long', weapon: 'sword', fur: '#ffffff' },
    swordsman:{ name: '정예 검수', robe: '#c2cee0', robe2: '#8e9cb6', belt: '#2b4f86', hair: '#15151c', style: 'pony', weapon: 'sword', angry: true },
    sisters:  { name: '쌍검 자매', robe: '#e8c2d0', robe2: '#b88e9e', belt: '#2b4f86', hair: '#1f1a2a', style: 'buns', weapon: 'saber', angry: true },
    guard:    { name: '철갑 위사', robe: '#6a7280', robe2: '#474e5a', belt: '#1c1c22', hair: '#15151c', style: 'bald', weapon: 'club', fur: '#aab6cc', skin: '#c99874', angry: true },
    dart:     { name: '홍', robe: '#7a3a4a', robe2: '#552632', belt: '#1c1c22', hair: '#15151c', style: 'hat', weapon: 'saber', angry: true },
    danmok:   { name: '단목', robe: '#2b4f86', robe2: '#1d365c', belt: '#e2b84a', hair: '#1a1a20', style: 'topknot', weapon: 'spear', beard: true, fur: '#dfe6f2', angry: true },
    baek:     { name: '백무극', robe: '#f3f6fb', robe2: '#c2cee0', belt: '#e2b84a', hair: '#f0f0f6', style: 'topknot', weapon: 'saber', beard: true, fur: '#e2b84a', skin: '#e2c2a4', angry: true },
    // 3장
    n_torch: { name: '횃불잡이', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_scribe: { name: '먹칠꾼', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_mask: { name: '사십칠호', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_bell: { name: '요령잡이', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_three: { name: '삼호', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_two: { name: '이호', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_guard: { name: '위사', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_sickle: { name: '구호', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_drum: { name: '북잡이', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_old: { name: '늙은 무명객', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    n_one: { name: '일호', robe: '#8a8a90', robe2: '#5c5c62', belt: '#2a2a30', hair: '#15151c', style: 'hat', weapon: 'sword', angry: true },
    mumyeong: { name: '무명', robe: '#e8e2d2', robe2: '#b8b2a2', belt: '#b8b2a2', hair: '#3a3a44', style: 'long', weapon: 'sword' },
    janggu: { name: '장구', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    jangbaek: { name: '장백', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    gichan: { name: '기찬', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    dalrae: { name: '달래', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    seoha: { name: '서하', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    mantong: { name: '약장수 만통', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    eunchae: { name: '고은채', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    boreum: { name: '탁보름', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    hansol: { name: '지한솔', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    daesan: { name: '우대산', robe: '#b08a5a', robe2: '#7d6240', belt: '#f3efe2', hair: '#2a1c14', style: 'topknot', weapon: 'none', ally: true },
    jumo:  { name: '주모', robe: '#b0563f', robe2: '#7d3a2a', belt: '#e9dba6', hair: '#2a1c14', style: 'buns', weapon: 'none' },
    yeom:  { name: '염호', robe: '#4a6a72', robe2: '#324a50', belt: '#c9a45c', hair: '#1d1d24', style: 'hat', weapon: 'sword' },
    bandit:{ name: '장삼', robe: '#7b5a3a', robe2: '#553c26', belt: '#2a2018', hair: '#2a1c14', style: 'bald', beard: true, weapon: 'club', fur: '#a58a66', skin: '#d9a57c', angry: true },
    doyun: { name: '도윤', robe: '#2c2c3a', robe2: '#1d1d28', belt: '#8a8fa8', hair: '#15151c', style: 'pony', weapon: 'sword', fur: '#8a8fa8' },
    doyunOld: { name: '도윤', robe: '#2c2c3a', robe2: '#1d1d28', belt: '#8a8fa8', hair: '#15151c', style: 'hat', weapon: 'sword' },
    dojin: { name: '도진', robe: '#33222a', robe2: '#22161c', belt: '#c23b3b', hair: '#15151c', style: 'band', band: '#c23b3b', weapon: 'saber', fur: '#8a8fa8', angry: true },
    chaser:{ name: '추격대', robe: '#2c2c3a', robe2: '#1d1d28', belt: '#8a8fa8', hair: '#15151c', style: 'hat', weapon: 'spear', angry: true },
    hobeop:{ name: '철담', robe: '#5b6270', robe2: '#3c424d', belt: '#1c1c22', hair: '#15151c', style: 'bald', weapon: 'club', fur: '#8a8fa8', skin: '#c99874', angry: true, beard: true },
    gwak:  { name: '곽창', robe: '#8a2f35', robe2: '#5c1e24', belt: '#1c1c22', hair: '#1a1a20', style: 'topknot', beard: true, weapon: 'saber', fur: '#6f7388', angry: true },
    heukrang: { name: '흑랑', robe: '#1e1e28', robe2: '#12121a', belt: '#b33a3a', hair: '#dcdce4', style: 'long', weapon: 'saber', fur: '#e8e8f0', angry: true, skin: '#d8b89c' },
  };

  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function outline(cv) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height;
    const d = g.getImageData(0, 0, w, h), a = d.data, add = [];
    const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) add.push(x, y);
    }
    g.fillStyle = OUT;
    for (let i = 0; i < add.length; i += 2) g.fillRect(add[i], add[i + 1], 1, 1);
  }

  // 48×48, 오른쪽을 보는 무사. 발바닥은 y=46.
  function drawFighter(key) {
    const L = LOOKS[key] || LOOKS.hero;
    const cv = mk(48, 48), g = cv.getContext('2d');
    const p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
    const skin = L.skin || '#f1c9a2', skin2 = '#c98f6a';

    // 다리와 신
    p(L.robe2, 17, 36, 4, 8); p(L.robe2, 23, 36, 4, 8);
    p('#1b1820', 16, 44, 6, 2); p('#1b1820', 22, 44, 6, 2);
    // 뒤쪽 팔
    p(L.robe2, 12, 21, 4, 8); p(skin2, 12, 29, 3, 2);
    // 몸통(도포)
    for (let y = 20; y <= 38; y++) {
      const k = (y > 27 ? 1 : 0) + (y > 33 ? 1 : 0);
      p(L.robe, 15 - k, y, 12 + k * 2, 1);
      p(L.robe2, 15 - k, y, 3, 1);
    }
    p('#f3efe2', 20, 20, 1, 1); p('#f3efe2', 21, 21, 1, 2); p('#f3efe2', 22, 20, 1, 1);
    p(L.belt, 14, 28, 14, 2); p(L.belt, 19, 30, 2, 4);
    // 털 망토(흑랑문)
    if (L.fur) {
      p(L.fur, 13, 19, 16, 3);
      for (let x = 13; x < 29; x += 2) p(L.fur, x, 22, 1, 1);
      p('#ffffff55', 14, 19, 14, 1);
    }
    // 머리
    p(skin, 17, 10, 8, 9); p(skin2, 17, 18, 8, 1); p(skin2, 17, 10, 1, 9);
    p('#15121d', 21, 14, 1, 2); p('#15121d', 24, 14, 1, 2);
    if (L.angry) { p('#15121d', 20, 12, 2, 1); p('#15121d', 23, 13, 2, 1); }
    // 머리카락
    const H = L.hair;
    if (L.style !== 'bald') { p(H, 16, 8, 10, 3); p(H, 16, 10, 2, 6); p(H, 17, 7, 8, 1); }
    if (L.style === 'topknot') { p(H, 19, 4, 4, 3); p('#b33a3a', 19, 7, 4, 1); }
    if (L.style === 'pony') { p(H, 13, 9, 3, 3); p(H, 12, 11, 3, 9); p(H, 11, 18, 2, 4); p('#e9dba6', 15, 9, 1, 2); }
    if (L.style === 'long') { p(H, 14, 9, 3, 15); p(H, 13, 14, 2, 12); p(H, 25, 10, 1, 4); }
    if (L.style === 'buns') { p(H, 15, 5, 4, 4); p(H, 23, 5, 4, 4); p('#b33a3a', 16, 8, 2, 1); p('#b33a3a', 24, 8, 2, 1); }
    if (L.style === 'band') { p(L.band, 16, 11, 10, 1); p(L.band, 12, 11, 4, 1); p(L.band, 11, 12, 2, 3); }
    if (L.style === 'bald') { p(skin, 18, 9, 6, 1); p('#ffffff66', 20, 10, 2, 1); }
    if (L.style === 'hat') {
      for (let r = 0; r < 6; r++) p(r % 2 ? '#c9a45c' : '#dcb970', 20 - r * 2 - 1, 4 + r, 4 + r * 4, 1);
      p('#8a6a35', 10, 10, 22, 1);
    }
    if (L.beard) { p(H, 19, 17, 6, 2); p(H, 20, 19, 4, 2); p(H, 21, 21, 2, 1); }

    // 앞쪽 팔과 무기
    if (L.weapon !== 'none') {
      p(L.robe, 24, 21, 6, 4); p(L.robe2, 24, 24, 6, 1); p(skin, 30, 22, 2, 2);
    } else {
      p(L.robe, 24, 21, 4, 8); p(skin, 25, 29, 3, 2); p('#f0d27a', 24, 31, 5, 4); p('#b89a4a', 24, 31, 5, 1);
    }
    if (L.weapon === 'sword') {
      p('#3a2a1c', 31, 21, 2, 5); p('#e2b84a', 29, 20, 6, 1);
      for (let i = 0; i < 16; i++) { const x = 31 + Math.floor(i / 3); p('#dfe6f2', x, 19 - i, 2, 1); p('#ffffff', x, 19 - i, 1, 1); }
    }
    if (L.weapon === 'saber') {
      p('#3a2a1c', 31, 21, 2, 5); p('#e2b84a', 29, 20, 6, 1);
      for (let i = 0; i < 17; i++) { const x = 30 + Math.floor(i / 2.4), w = i > 13 ? 2 : 4; p('#c9d0de', x, 19 - i, w, 1); p('#ffffff', x, 19 - i, 1, 1); }
    }
    if (L.weapon === 'spear') {
      for (let i = 0; i < 40; i++) p('#7a5a36', 30 + Math.floor(i / 8), 43 - i, 1, 1);
      p('#dfe6f2', 34, 0, 2, 4); p('#ffffff', 35, 0, 1, 2); p('#b33a3a', 33, 4, 4, 2);
    }
    if (L.weapon === 'club') {
      for (let i = 0; i < 9; i++) p('#6a4a2c', 31 + Math.floor(i / 4), 25 - i, 2, 1);
      p('#7d5a38', 31, 5, 6, 12); p('#5a3e24', 31, 5, 2, 12);
      p('#c9d0de', 33, 7, 1, 1); p('#c9d0de', 35, 10, 1, 1); p('#c9d0de', 33, 13, 1, 1); p('#c9d0de', 36, 15, 1, 1);
    }
    if (L.weapon === 'staff') {
      p('#7a5a36', 31, 8, 2, 38); p('#5a3e24', 31, 8, 1, 38);
      p('#c98a3a', 33, 12, 4, 5); p('#a86f22', 34, 10, 2, 2); // 호리병
    }
    outline(cv);
    return cv;
  }

  // ---------- 배경 (320×180) ----------
  const BG = {
    home:  { sky: ['#f6c98e', '#f3dba8', '#e8e6c4', '#cfe3d0'], orb: [250, 40, 14, '#fff3d0'], far: '#9db8b0', mid: '#6f9a82', gr: '#8a7a5a', gr2: '#7a6b4e', extra: 'dojo' },
    road:  { sky: ['#8fc4e8', '#a9d4ee', '#c6e3f0', '#e4f1ee'], orb: [60, 34, 12, '#fffbe0'], far: '#8fb0c8', mid: '#5d9070', gr: '#9a8a62', gr2: '#857650', extra: 'bamboo' },
    gate:  { sky: ['#7a3a52', '#b8524e', '#e0803f', '#f2b45a'], orb: [240, 78, 16, '#ffe9a8'], far: '#6a3d55', mid: '#4a2e45', gr: '#5a4350', gr2: '#4a3642', extra: 'gate' },
    field: { sky: ['#5a4a7a', '#a8648a', '#e89a6a', '#f6d08a'], orb: [200, 84, 15, '#fff0c0'], far: '#6a5a8a', mid: '#58705a', gr: '#7a8a52', gr2: '#66764a', extra: 'reeds' },
    peak:  { sky: ['#6a8ab8', '#8aa8cc', '#b4c8de', '#dfe8f2'], orb: [70, 36, 11, '#ffffff'], far: '#e8eef6', mid: '#aabbd0', gr: '#cfd8e4', gr2: '#b4c0d0', extra: 'peak' },
    ash:   { sky: ['#3a3038', '#5a4048', '#8a5848', '#c08858'], orb: [236, 82, 13, '#ffb070'], far: '#4a3c44', mid: '#3a3036', gr: '#504848', gr2: '#3c3636', extra: 'ash' },
    vault: { sky: ['#120e12', '#1c1418', '#2a1a1c', '#3a2220'], orb: [160, 92, 20, '#c8602a'], far: '#241a1c', mid: '#1a1416', gr: '#3a3030', gr2: '#2c2424', extra: 'vault' },
    // 도입 장면: 열 해 전 겨울밤의 검당, 그리고 이튿날 아침
    snowday: { sky: ['#c9d6e2', '#d8e2ea', '#e6ecee', '#f0f1ec'], orb: [250, 40, 11, '#fffaf0'], far: '#aebccc', mid: '#94a6b8', gr: '#e4e8ee', gr2: '#ccd4de', extra: 'dojo', winter: true, lit: false },
    back:  { sky: ['#0e1224', '#161c36', '#1f2848', '#2c3860'], orb: [252, 34, 9, '#e8ecf8'], far: '#1c2440', mid: '#18203a', gr: '#5a6480', gr2: '#4a5470', extra: 'back', gate: 'open', mirror: true },
    backshut: { sky: ['#0e1224', '#161c36', '#1f2848', '#2c3860'], orb: [252, 34, 9, '#e8ecf8'], far: '#1c2440', mid: '#18203a', gr: '#5a6480', gr2: '#4a5470', extra: 'back', mirror: true },
    out:   { sky: ['#1a1020', '#2c1626', '#4a1e24', '#7a2c20'], orb: [286, 30, 9, '#e8d0c8'], far: '#241828', mid: '#1c1626', gr: '#5a6480', gr2: '#4a5470', extra: 'out', mirror: true },
    // 계절에 하는 일의 장소들
    falls:  { sky: ['#8fc4e8', '#a9d4ee', '#c6e3f0', '#e4f1ee'], orb: [60, 30, 10, '#fffbe0'], far: '#8fb0a0', mid: '#5d9070', gr: '#7f9a66', gr2: '#6a8656', extra: 'falls' },
    stream: { sky: ['#8fc4e8', '#a9d4ee', '#c6e3f0', '#e4f1ee'], orb: [60, 30, 10, '#fffbe0'], far: '#9db8b0', mid: '#6f9a7a', gr: '#86aa62', gr2: '#6f9450', extra: 'stream' },
    market: { sky: ['#f6c98e', '#f3dba8', '#e8e6c4', '#cfe3d0'], orb: [250, 40, 14, '#fff3d0'], far: '#9db8b0', mid: '#6f9a7a', gr: '#b89a6a', gr2: '#a08456', extra: 'market' },
    hill:   { sky: ['#8fc4e8', '#a9d4ee', '#c6e3f0', '#e4f1ee'], orb: [60, 30, 10, '#fffbe0'], far: '#8fb0a0', mid: '#5d9070', gr: '#7fa860', gr2: '#6a9450', extra: 'hill' },
    grave:  { sky: ['#5a4a7a', '#a8648a', '#e89a6a', '#f6d08a'], orb: [70, 84, 13, '#fff0c0'], far: '#6a5a8a', mid: '#58507a', gr: '#6f8a52', gr2: '#5d7846', extra: 'grave' },
    roof:   { sky: ['#f6c98e', '#f3dba8', '#e8e6c4', '#cfe3d0'], orb: [250, 40, 14, '#fff3d0'], far: '#9db8b0', mid: '#6f9a7a', gr: '#4a5566', gr2: '#3d4654', extra: 'roof' },
    door:   { sky: ['#f6c98e', '#f3dba8', '#e8e6c4', '#cfe3d0'], orb: [250, 40, 14, '#fff3d0'], far: '#9db8b0', mid: '#6f9a7a', gr: '#b89a6a', gr2: '#a08456', extra: 'door' },
    doorsnow: { sky: ['#343a5a', '#55547a', '#86708c', '#c8989c'], orb: [252, 36, 8, '#eef0f8'], far: '#7c88a8', mid: '#a4b0c8', gr: '#dfe6f0', gr2: '#c4cede', extra: 'door', snow: true },
    roofsnow: { sky: ['#343a5a', '#55547a', '#86708c', '#c8989c'], orb: [252, 36, 8, '#eef0f8'], far: '#7c88a8', mid: '#a4b0c8', gr: '#dfe6f0', gr2: '#c4cede', extra: 'roof', snow: true },
    wall:   { sky: ['#8fc4e8', '#a9d4ee', '#c6e3f0', '#e4f1ee'], orb: [60, 30, 10, '#fffbe0'], far: '#8fb0a0', mid: '#5d9070', gr: '#86aa62', gr2: '#6f9450', extra: 'wall' },
    homenight: { sky: ['#0e1224', '#161c36', '#1f2848', '#2c3860'], orb: [252, 34, 9, '#e8ecf8'], far: '#1c2440', mid: '#18203a', gr: '#4c4a5c', gr2: '#3e3c4e', extra: 'dojo', lit: true },
    kitchen: { sky: ['#000', '#000', '#000', '#000'], orb: [0, -40, 1, '#000'], far: '#000', mid: '#000', inside: true, wall: '#6a5040', wall2: '#4a3628', beam: '#4a3628', gr: '#8a7052', gr2: '#75603f', extra: 'kitchen' },
    room:   { sky: ['#000', '#000', '#000', '#000'], orb: [0, -40, 1, '#000'], far: '#000', mid: '#000', inside: true, wall: '#d8c9a8', wall2: '#8a6a50', beam: '#8a6a50', gr: '#b08c5e', gr2: '#9a7850', extra: 'room' },
    study:  { sky: ['#000', '#000', '#000', '#000'], orb: [0, -40, 1, '#000'], far: '#000', mid: '#000', inside: true, wall: '#cdbd9a', wall2: '#8a6a50', beam: '#8a6a50', gr: '#b08c5e', gr2: '#9a7850', extra: 'room', bare: true },
    shrine: { sky: ['#000', '#000', '#000', '#000'], orb: [0, -40, 1, '#000'], far: '#000', mid: '#000', inside: true, wall: '#3a2a26', wall2: '#2a1c18', beam: '#2a1c18', gr: '#5a4638', gr2: '#4a382c', extra: 'shrine' },
    night: { sky: ['#0e1224', '#161c36', '#1f2848', '#2c3860'], orb: [252, 34, 9, '#e8ecf8'], far: '#1c2440', mid: '#18203a', gr: '#5a6480', gr2: '#4a5470', extra: 'dojo', winter: true },
    dawn:  { sky: ['#3a3a48', '#5a5660', '#8a7e7c', '#c0aa98'], orb: [58, 82, 9, '#f0d8c0'], far: '#4a4a58', mid: '#3c3c48', gr: '#9a9aa6', gr2: '#82828e', extra: 'ruin' },
    hall:  { sky: ['#12121f', '#1a1a2e', '#22223a', '#2c2c48'], orb: [70, 30, 13, '#e8e8f4'], far: '#1e1e33', mid: '#18182a', gr: '#3a3440', gr2: '#2e2a35', extra: 'hall' },
  };
  function rnd(i) { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

  function drawBg(kind) {
    const P = BG[kind] || BG.road, cv = mk(320, 180), g = cv.getContext('2d');
    const p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
    const HZ = 104; // 지평선
    for (let i = 0; i < 4; i++) {
      p(P.sky[i], 0, i * 26, 320, 26);
      if (i < 3) for (let x = (i % 2); x < 320; x += 2) p(P.sky[i + 1], x, i * 26 + 24, 1, 1), p(P.sky[i], x + 1, i * 26 + 27, 1, 1);
    }
    const [ox, oy, or, oc] = P.orb;
    g.fillStyle = oc; for (let y = -or; y <= or; y++) { const w = Math.round(Math.sqrt(or * or - y * y)); g.fillRect(ox - w, oy + y, w * 2, 1); }
    if (kind === 'hall') for (let i = 0; i < 40; i++) p('#ffffff', Math.floor(rnd(i) * 320), Math.floor(rnd(i + 99) * 70), 1, 1);
    for (let x = 0; x < 320; x++) {
      const h1 = 34 + 16 * Math.sin(x * 0.021 + 1) + 9 * Math.sin(x * 0.057);
      p(P.far, x, Math.round(HZ - h1), 1, 60);
    }
    for (let x = 0; x < 320; x++) {
      const h2 = 14 + 8 * Math.sin(x * 0.034 + 4) + 4 * Math.sin(x * 0.09 + 2);
      p(P.mid, x, Math.round(HZ - h2), 1, 40);
    }
    // 땅
    p(P.gr, 0, HZ, 320, 76); p(P.gr2, 0, HZ, 320, 2);
    for (let i = 0; i < 160; i++) p(P.gr2, Math.floor(rnd(i + 7) * 320), HZ + 4 + Math.floor(rnd(i + 31) * 70), 2 + Math.floor(rnd(i) * 3), 1);

    if (P.extra === 'bamboo') {
      for (let i = 0; i < 9; i++) {
        const x = 8 + Math.floor(rnd(i + 3) * 300), top = 18 + Math.floor(rnd(i + 5) * 40), c = i % 2 ? '#3f7a4c' : '#4f9460';
        p(c, x, top, 3, HZ + 6 - top); p('#2e5a38', x, top, 1, HZ + 6 - top);
        for (let y = top + 8; y < HZ; y += 11) p('#2e5a38', x, y, 3, 1);
        for (let k = 0; k < 4; k++) p('#5fa86e', x - 6 + k * 4, top + k * 3 - 2, 6, 2);
      }
    }
    if (P.extra === 'reeds') {
      for (let i = 0; i < 46; i++) {
        const x = Math.floor(rnd(i + 11) * 320), hgt = 8 + Math.floor(rnd(i + 21) * 12);
        p('#8a9a5a', x, HZ - hgt + 4, 1, hgt); p('#e9dba6', x - 1, HZ - hgt + 2, 3, 3);
      }
      p('#8ab0c8', 0, HZ + 30, 320, 10); for (let x = 0; x < 320; x += 9) p('#c8e0ee', x + (x % 2), HZ + 33, 5, 1);
    }
    if (P.extra === 'peak') {
      for (let x = 0; x < 320; x++) { const h1 = 34 + 16 * Math.sin(x * 0.021 + 1) + 9 * Math.sin(x * 0.057); p('#ffffff', x, Math.round(HZ - h1), 1, 5); }
      p('#8e9cb6', 84, 28, 152, 6); p('#c2cee0', 76, 22, 168, 6); p('#f3f6fb', 76, 20, 168, 2);
      for (const x of [96, 150, 164, 218]) { p('#c2cee0', x, 34, 8, 72); p('#f3f6fb', x + 2, 34, 3, 72); }
      for (const x of [40, 272]) { p('#5a3e24', x, 40, 2, 66); p('#f3f6fb', x + 2, 42, 14, 24); p('#3f72b8', x + 6, 48, 6, 2); p('#3f72b8', x + 8, 46, 2, 12); }
      for (let i = 0; i < 30; i++) p('#ffffff', Math.floor(rnd(i + 3) * 320), Math.floor(rnd(i + 17) * 100), 1, 1);
    }
    if (P.extra === 'dojo') {
      p('#5a3a2a', 30, 64, 120, 42); p('#e9dcc0', 36, 72, 108, 34); p('#5a3a2a', 60, 72, 2, 34); p('#5a3a2a', 116, 72, 2, 34); p('#3a2a22', 80, 82, 20, 24);
      for (let r = 0; r < 10; r++) p(r % 2 ? '#3d4654' : '#4a5566', 20 + r * 2 - (r > 7 ? 6 : 0), 62 - r * 1.6, 140 - r * 4 + (r > 7 ? 12 : 0), 2);
      for (let x = 170; x < 320; x += 12) { p('#7a5a36', x, 92, 2, 16); } p('#7a5a36', 170, 96, 150, 2);
      p('#5a3e24', 268, 60, 4, 46);
      if (P.winter) {
        // 겨울: 빈 가지와 지붕·담장에 쌓인 눈
        p('#5a3e24', 258, 56, 12, 2); p('#5a3e24', 270, 50, 12, 2); p('#5a3e24', 262, 48, 2, 8); p('#5a3e24', 280, 44, 2, 6);
        p('#e8ecf8', 258, 55, 12, 1); p('#e8ecf8', 270, 49, 12, 1);
        p('#e8ecf8', 26, 45, 128, 2); p('#e8ecf8', 20, 61, 140, 1); p('#e8ecf8', 170, 95, 150, 1);
        if (P.lit !== false) { p('#ffd08a', 36, 72, 108, 34); p('#5a3a2a', 60, 72, 2, 34); p('#5a3a2a', 116, 72, 2, 34); p('#3a2a22', 80, 82, 20, 24); }
      } else { g.fillStyle = '#d98a8a'; for (let i = 0; i < 26; i++) g.fillRect(250 + Math.floor(rnd(i) * 40), 44 + Math.floor(rnd(i + 9) * 24), 4, 3); }
    }
    if (P.extra === 'back' || P.extra === 'out') {
      const wall = (x0, w) => {   // 눈 쌓인 돌담
        p('#6e6a74', x0, 82, w, 24);
        for (let r = 0; r < 5; r++) { p('#56525c', x0, 86 + r * 5, w, 1); for (let x = x0; x < x0 + w; x += 11) p('#56525c', x + (r % 2) * 5, 82 + r * 5, 1, 4); }
        p('#3d4654', x0 - 2, 79, w + 4, 3); p('#e8ecf8', x0 - 2, 78, w + 4, 1);
      };
      const gate = (x, open) => {   // 뒷문: 빗장은 안쪽에만 있다
        p('#3d4654', x - 8, 64, 48, 3); p('#4a5566', x - 5, 61, 42, 3); p('#e8ecf8', x - 5, 60, 42, 1);
        p('#5a3a2a', x - 2, 67, 4, 39); p('#5a3a2a', x + 30, 67, 4, 39); p('#5a3a2a', x - 2, 67, 36, 3);
        if (open) { p('#0a0c16', x + 2, 70, 28, 36); p('#7a5a36', x + 2, 70, 5, 36); p('#7a5a36', x + 25, 70, 5, 36); }
        else {
          p('#7a5a36', x + 2, 70, 28, 36); p('#5a3e24', x + 15, 70, 2, 36);
          for (const dx of [8, 22]) p('#684a2c', x + dx, 70, 1, 36);
          if (P.extra === 'back') { p('#2a1c14', x + 3, 87, 26, 3); p('#4a3424', x + 3, 87, 26, 1); }
        }
      };
      if (P.extra === 'back') {
        // 검당 뒷마당: 뒷벽, 장독대, 돌담과 뒷문
        p('#5a3a2a', 0, 64, 96, 42); p('#b8ab94', 0, 72, 90, 34); p('#5a3a2a', 40, 72, 2, 34);
        for (let r = 0; r < 10; r++) p(r % 2 ? '#3d4654' : '#4a5566', 0, 62 - r * 1.6, 106 - r * 2 + (r > 7 ? 6 : 0), 2);
        p('#e8ecf8', 0, 45, 100, 2); p('#e8ecf8', 0, 61, 108, 1);
        p('#6a6a74', 108, 104, 44, 3); p('#e8ecf8', 108, 103, 44, 1);
        for (const [x, w, hh] of [[110, 10, 12], [122, 13, 16], [137, 9, 10]]) { p('#4a3024', x, 103 - hh, w, hh); p('#6a4634', x + 1, 103 - hh, 2, hh); p('#2e1e16', x + 1, 102 - hh, w - 2, 1); p('#e8ecf8', x + 1, 101 - hh, w - 2, 1); }
        wall(160, 160); gate(238, P.gate === 'open');
        p('#5a3e24', 300, 44, 4, 35); p('#5a3e24', 290, 52, 12, 2); p('#5a3e24', 302, 46, 12, 2); p('#e8ecf8', 290, 51, 12, 1); p('#e8ecf8', 302, 45, 12, 1);
      } else {
        // 담 밖: 담 너머로 불타는 검당, 오른쪽은 산길
        p('#1a1216', 16, 54, 150, 26); p('#1a1216', 30, 46, 122, 8);
        for (let x = 4; x < 196; x += 5) { const hh = 6 + Math.floor(rnd(x) * 22); p('#c8401a', x, 79 - hh, 4, hh); p('#ff9a4a', x + 1, 79 - Math.floor(hh * 0.7), 3, Math.floor(hh * 0.7)); p('#ffe08a', x + 1, 79 - Math.floor(hh * 0.35), 2, Math.floor(hh * 0.35)); p('#c8401a', x + 1, 76 - hh, 2, 3); p('#c8401a', x + 2, 73 - hh, 1, 3); }
        wall(0, 204); gate(70, false);
        p('#5a3e24', 262, 50, 4, 56); p('#5a3e24', 252, 58, 12, 2); p('#5a3e24', 264, 52, 14, 2); p('#e8ecf8', 252, 57, 12, 1); p('#e8ecf8', 264, 51, 14, 1);
      }
    }
    if (P.extra === 'dojo' && P.lit === true) { p('#ffd08a', 36, 72, 108, 34); p('#5a3a2a', 60, 72, 2, 34); p('#5a3a2a', 116, 72, 2, 34); p('#3a2a22', 80, 82, 20, 24); }
    if (P.inside) {   // 방 안: 하늘과 산을 벽으로 덮는다
      p(P.wall, 0, 0, 320, HZ); p(P.wall2, 0, HZ - 3, 320, 3); p(P.beam, 0, 0, 320, 5);
      for (const x of [0, 316]) p(P.beam, x, 0, 4, HZ);
    }
    const pine = (x, y) => { p('#5a3e24', x + 5, y + 24, 3, 82 - y); for (let k = 0; k < 5; k++) p(k % 2 ? '#2f6a44' : '#3f7a4c', x - k * 2 + 2, y + k * 7, 9 + k * 4, 7); };
    if (P.extra === 'falls') {
      p('#6c7a80', 150, 14, 170, 92);
      for (let y = 14; y < 106; y += 4) p('#6c7a80', 145 + Math.floor(rnd(y) * 5), y, 6, 4);
      for (let i = 0; i < 26; i++) p('#586870', 152 + Math.floor(rnd(i + 2) * 156), 18 + Math.floor(rnd(i + 40) * 84), 6 + Math.floor(rnd(i) * 10), 2);
      p('#3f6a4a', 148, 10, 172, 5); for (let x = 150; x < 320; x += 7) p('#4f8460', x, 8 + (x % 3), 5, 3);
      p('#cfe6f2', 214, 14, 24, 96); p('#ffffff', 218, 14, 5, 96); p('#ffffff', 229, 14, 3, 96); p('#a8cfe4', 214, 14, 2, 96); p('#a8cfe4', 236, 14, 2, 96);
      p('#6aa4c8', 176, 106, 120, 12); p('#8fc0dc', 176, 106, 120, 2);
      for (let i = 0; i < 14; i++) p('#ffffff', 200 + Math.floor(rnd(i + 8) * 54), 104 + Math.floor(rnd(i + 3) * 6), 4, 2);
      for (let i = 0; i < 10; i++) p('#c8e0ee', 182 + Math.floor(rnd(i + 21) * 104), 110 + Math.floor(rnd(i + 5) * 6), 5, 1);
      pine(20, 52); pine(58, 46); pine(104, 56);
    }
    if (P.extra === 'stream') {
      p('#6aa4c8', 0, 106, 320, 11); p('#8fc0dc', 0, 106, 320, 2); p('#4f86ac', 0, 116, 320, 1);
      for (let i = 0; i < 30; i++) p('#c8e0ee', Math.floor(rnd(i + 4) * 316), 108 + Math.floor(rnd(i + 60) * 8), 5, 1);
      for (const [x, w] of [[40, 9], [128, 7], [250, 10]]) { p('#7a7f86', x, 111, w, 4); p('#9aa0a8', x + 1, 110, w - 2, 2); }
      for (let i = 0; i < 40; i++) { const x = Math.floor(rnd(i + 12) * 318), hh = 6 + Math.floor(rnd(i) * 5); p(i % 2 ? '#4f8a4a' : '#6aa860', x, 106 - hh, 1, hh); }
      p('#5a3e24', 278, 46, 5, 60); p('#5a3e24', 270, 54, 10, 3); p('#6aa860', 250, 36, 64, 9);
      for (let i = 0; i < 16; i++) p(i % 2 ? '#7fb060' : '#5f9a4c', 250 + i * 4, 40 + (i % 3) * 3, 3, 24 + Math.floor(rnd(i + 2) * 22));
    }
    if (P.extra === 'market') {
      const stall = (x, c1) => {
        p('#5a3e24', x, 72, 3, 34); p('#5a3e24', x + 55, 72, 3, 34);
        for (let i = 0; i < 8; i++) p(i % 2 ? c1 : '#e9dcc0', x - 4 + i * 8.25, 64, 9, 10);
        p('#3a2a22', x - 4, 73, 66, 1);
        p('#8a6238', x + 2, 92, 54, 5); p('#a87a48', x + 2, 92, 54, 1); p('#5a3e24', x + 4, 97, 3, 9); p('#5a3e24', x + 51, 97, 3, 9);
      };
      stall(14, '#b84a3a'); stall(128, '#3f72b8'); stall(240, '#d9a441');
      for (const x of [22, 34, 46]) { p('#4a3024', x, 85, 8, 7); p('#2e1e16', x + 1, 84, 6, 1); }
      for (const x of [138, 150, 164]) { p('#c9a060', x, 87, 10, 5); p('#e06a4a', x + 2, 85, 6, 3); }
      for (const x of [250, 262, 276]) { p('#f3efe2', x, 88, 8, 4); p('#c9c2ae', x, 91, 8, 1); }
      p('#5a3e24', 104, 40, 2, 66); p('#b84a3a', 106, 42, 12, 22); p('#e9dcc0', 109, 47, 6, 2); p('#e9dcc0', 111, 47, 2, 12); p('#e9dcc0', 109, 57, 6, 2);
      for (const x of [78, 206]) { p('#3a2a22', x, 58, 1, 6); p('#e0803f', x - 3, 64, 7, 8); p('#ffd08a', x - 1, 66, 3, 4); }
    }
    if (P.extra === 'hill' || P.extra === 'grave') {
      pine(14, 46); pine(60, 52); pine(286, 44);
      for (let i = 0; i < 26; i++) { const x = Math.floor(rnd(i + 14) * 312), y = 108 + Math.floor(rnd(i + 33) * 60); p('#4f8a4a', x, y, 5, 3); p('#6aa860', x + 1, y - 1, 3, 1); if (i % 3 === 0) p(i % 2 ? '#f3efe2' : '#f2c84a', x + 2, y - 2, 1, 1); }
      if (P.extra === 'hill') {
        for (const x of [150, 190, 232]) { p('#4f8a4a', x, 96, 16, 10); p('#6aa860', x + 2, 93, 12, 4); p('#f2c84a', x + 4, 95, 1, 1); p('#f3efe2', x + 10, 97, 1, 1); }
        p('#c9a060', 118, 99, 12, 7); p('#a8824a', 118, 99, 12, 1); p('#6aa860', 120, 97, 8, 2);
      } else {
        for (let y = 0; y < 22; y++) { const w = Math.round(34 * Math.sqrt(1 - Math.pow((21 - y) / 22, 2))); p(y < 5 ? '#8fba6a' : '#6f9a5a', 220 - w, 84 + y, w * 2, 1); }
        p('#9aa0a8', 170, 90, 8, 16); p('#7a7f86', 170, 90, 2, 16); p('#c8ccd2', 173, 93, 3, 1); p('#c8ccd2', 173, 96, 3, 1);
        p('#8a6238', 184, 100, 14, 2); p('#5a3e24', 185, 102, 2, 4); p('#5a3e24', 195, 102, 2, 4); p('#f3efe2', 189, 97, 4, 3);
      }
    }
    if (P.extra === 'roof') {
      const W = P.snow, tc = W ? ['#e6ecf5', '#d6deea', '#b4c0d4', '#f6f8fc'] : ['#4a5566', '#3d4654', '#2e3644', '#5a6678'];
      for (let r = 0; r < 20; r++) { p(r % 2 ? tc[1] : tc[0], 0, HZ + 6 + r * 4, 320, 4); for (let x = (r % 2) * 5; x < 320; x += 10) p(tc[2], x, HZ + 6 + r * 4, 1, 4); }
      p(tc[2], 0, HZ + 2, 320, 4); p(tc[3], 0, HZ + 2, 320, 1);
      for (let x = 6; x < 320; x += 16) p(tc[3], x, HZ, 8, 2);
      p('#5a3e24', 20, 60, 4, 46);
      if (W) {
        // 겨울: 빈 가지와 눈, 쓸어 놓은 기와 한 장
        for (const [x, y, w] of [[12, 62, 9], [23, 56, 10], [8, 52, 6], [28, 48, 7], [16, 46, 5]]) { p('#5a3e24', x, y, w, 1); p('#f6f8fc', x, y - 1, w - 2, 1); }
        p('#5a3e24', 12, 52, 1, 10); p('#5a3e24', 32, 48, 1, 8); p('#5a3e24', 18, 46, 1, 6);
        const tx = 122, ty = HZ + 11;
        p('#b4c0d4', tx - 2, ty - 1, 36, 14); p('#56627a', tx, ty, 32, 12); p('#6a768e', tx, ty, 32, 1); p('#3d4654', tx, ty + 11, 32, 1);
        for (let i = 0; i < 6; i++) { const x = tx + 3 + i * 5, y = ty + 3 + (i % 2); p('#15121d', x, y, 2, 2); p('#15121d', x, y + 2, 2, 3); p('#15121d', x - 1, y + 3, 4, 1); p('#15121d', x - 1, y + 5, 1, 2); p('#15121d', x + 2, y + 5, 1, 2); }
        p('#15121d', tx + 29, ty + 7, 2, 2); p('#15121d', tx + 28, ty + 9, 1, 1);
      } else for (let i = 0; i < 22; i++) p('#d98a8a', 4 + Math.floor(rnd(i) * 36), 44 + Math.floor(rnd(i + 9) * 22), 4, 3);
      p('#8a6a50', 262, 84, 14, 22); p('#6a4e3a', 260, 82, 18, 3); for (let i = 0; i < 5; i++) p('#ffffff88', 268 + (i % 2) * 2, 76 - i * 5, 3, 3);
    }
    if (P.extra === 'door') {
      p('#cdb994', 0, 80, 320, 26); p('#b8a27c', 0, 100, 320, 6);
      for (let i = 0; i < 30; i++) p('#b8a27c', Math.floor(rnd(i + 6) * 316), 83 + Math.floor(rnd(i + 44) * 16), 4, 1);
      p('#3d4654', 0, 76, 320, 4); p('#4a5566', 0, 74, 320, 2); for (let x = 0; x < 320; x += 6) p('#2e3644', x, 74, 1, 6);
      p('#3d4654', 176, 56, 76, 4); p('#4a5566', 180, 52, 68, 4); p('#2e3644', 176, 60, 76, 1);
      p('#5a3a2a', 184, 61, 5, 45); p('#5a3a2a', 239, 61, 5, 45); p('#5a3a2a', 184, 61, 60, 4);
      p('#7a5a36', 189, 65, 50, 41); p('#5a3e24', 213, 65, 2, 41); for (const x of [197, 205, 222, 230]) p('#684a2c', x, 65, 1, 41);
      p('#2a1c14', 208, 84, 3, 3); p('#2a1c14', 217, 84, 3, 3);
      p('#e9dcc0', 191, 67, 6, 14); p('#3a2a22', 193, 69, 2, 3); p('#3a2a22', 193, 74, 2, 4);
      p('#5a3e24', 40, 40, 4, 40);
      if (P.snow) {
        // 겨울 저녁: 빈 가지, 지붕과 담에 쌓인 눈, 문간의 등, 문설주의 금, 눈 위 발자국
        for (const [x, y, w] of [[28, 44, 12], [44, 38, 14], [24, 34, 8], [48, 30, 9], [34, 26, 7]]) { p('#5a3e24', x, y, w, 1); p('#f6f8fc', x + 1, y - 1, w - 2, 1); }
        p('#5a3e24', 28, 34, 1, 10); p('#5a3e24', 56, 30, 1, 8); p('#5a3e24', 36, 26, 1, 8); p('#f6f8fc', 39, 39, 6, 1);
        p('#f6f8fc', 0, 72, 320, 2); p('#d6deea', 0, 74, 320, 1); for (let x = 3; x < 320; x += 11) p('#f6f8fc', x, 75, 5, 1);
        p('#f6f8fc', 180, 50, 68, 2); p('#f6f8fc', 176, 54, 76, 2); p('#d6deea', 176, 56, 76, 1);
        p('#f6f8fc', 0, 104, 184, 2); p('#f6f8fc', 244, 104, 76, 2);
        for (const y of [79, 88, 97]) p('#f0e6cc', 185, y, 3, 1);
        p('#3a2a22', 258, 62, 1, 6); p('#3a2a22', 255, 68, 7, 1); p('#ffd08a', 256, 69, 5, 7); p('#fff0c0', 257, 71, 3, 3); p('#3a2a22', 255, 76, 7, 1);
        for (let i = 0; i < 7; i++) { p('#b4c0d4', 300 - i * 12, 112 + (i % 2) * 3, 3, 2); }
      } else for (let i = 0; i < 24; i++) p('#d98a8a', 22 + Math.floor(rnd(i) * 40), 26 + Math.floor(rnd(i + 9) * 22), 4, 3);
    }
    if (P.extra === 'wall') {
      const top = (x) => (x > 196 && x < 236 ? 96 : 80);
      for (let x = 100; x < 320; x += 2) { const t = top(x); p('#8a8478', x, t, 2, 106 - t); if (t === 80) p('#3d4654', x, 77, 2, 3); }
      for (let r = 0; r < 6; r++) for (let x = 100; x < 320; x += 2) { const y = 85 + r * 4; if (y > top(x)) p('#6e685e', x, y, 2, 1); }
      for (let r = 0; r < 6; r++) for (let x = 100; x < 320; x += 11) { const xx = x + (r % 2) * 5, y = 82 + r * 4; if (y >= top(xx)) p('#6e685e', xx, y, 1, 4); }
      for (const [x, y, w] of [[204, 104, 8], [216, 106, 7], [226, 103, 9], [212, 100, 6]]) { p('#8a8478', x, y, w, 5); p('#a8a296', x, y, w, 1); }
      p('#5a3e24', 60, 50, 4, 56); for (let i = 0; i < 24; i++) p('#6aa860', 42 + Math.floor(rnd(i) * 40), 34 + Math.floor(rnd(i + 9) * 24), 5, 3);
    }
    if (P.extra === 'kitchen') {
      p('#e9dcc0', 190, 22, 44, 30); p('#5a3a2a', 190, 22, 44, 2); p('#5a3a2a', 190, 50, 44, 2); p('#5a3a2a', 190, 22, 2, 30); p('#5a3a2a', 232, 22, 2, 30); p('#5a3a2a', 211, 22, 2, 30); p('#5a3a2a', 190, 36, 44, 1);
      p('#8a6a50', 14, 76, 110, 30); p('#a8866a', 14, 76, 110, 2); p('#6a4e3a', 14, 104, 110, 2);
      for (const x of [26, 84]) { for (let y = 0; y < 10; y++) { const w = Math.round(13 * Math.sqrt(1 - Math.pow((9 - y) / 10, 2))); p('#1e1a1c', x + 13 - w, 66 + y, w * 2, 1); } p('#3a3438', x + 6, 68, 6, 1); p('#1e1a1c', x + 11, 63, 4, 3); }
      p('#1e1a1c', 58, 88, 16, 14); p('#e0803f', 61, 93, 10, 9); p('#ffd08a', 64, 97, 4, 5);
      p('#5a3a2a', 250, 40, 60, 3); for (const x of [254, 266, 278, 292]) { p('#f3efe2', x, 34, 8, 6); p('#c9c2ae', x, 39, 8, 1); }
      p('#5a3a2a', 136, 16, 44, 2); for (let i = 0; i < 4; i++) { const x = 142 + i * 9; p('#8a6238', x, 18, 1, 5); p(i === 2 ? '#c8401a' : '#6f9a5a', x - 2, 23, 5, 10); }
      for (const x of [258, 274, 290]) { p('#4a3024', x, 88, 12, 16); p('#6a4634', x + 1, 88, 2, 16); p('#2e1e16', x + 1, 86, 10, 2); }
    }
    if (P.extra === 'room') {
      p('#f3ecd8', 40, 20, 98, 84); for (let x = 40; x <= 136; x += 16) p('#8a6a50', x, 20, 2, 84); for (let y = 20; y <= 104; y += 14) p('#8a6a50', 40, y, 98, 1); p('#5a3a2a', 87, 20, 3, 84);
      p('#5a3a2a', 196, 30, 4, 74); p('#5a3a2a', 262, 30, 4, 74); for (const y of [30, 52, 74]) p('#5a3a2a', 196, y, 70, 3);
      for (let i = 0; i < 7; i++) p(['#b84a3a', '#3f72b8', '#d9a441', '#6f9a5a'][i % 4], 202 + i * 8, 38 + (i % 2) * 2, 6, 14 - (i % 2) * 2);
      for (let i = 0; i < 5; i++) { p('#e9dcc0', 204 + i * 11, 64, 8, 10); p('#c9c2ae', 204 + i * 11, 64, 8, 2); }
      p('#4a3024', 208, 86, 14, 16); p('#2e1e16', 209, 84, 12, 2); p('#e9dcc0', 232, 92, 20, 10); p('#c9c2ae', 232, 92, 20, 2);
      if (P.bare) { for (let y = 20; y < 104; y += 2) p('#4a5a8a44', 42, y, 94, 2); return cv; }
      p('#8a6238', 150, 96, 36, 4); p('#a87a48', 150, 96, 36, 1); p('#5a3e24', 152, 100, 3, 6); p('#5a3e24', 181, 100, 3, 6);
      p('#f3efe2', 156, 93, 14, 3); p('#3a2a22', 158, 94, 8, 1); p('#e9dcc0', 176, 86, 3, 10); p('#ffd08a', 176, 82, 3, 4); p('#ff9a4a', 177, 83, 1, 2);
    }
    if (P.extra === 'shrine') {
      for (let i = 0; i < 6; i++) { const x = 70 + i * 32; p('#8a8a94', x, 24, 22, 2); p('#c8ccd2', x, 24, 22, 1); p('#d9a441', x + 22, 23, 2, 4); p('#5a3a2a', x + 24, 24, 7, 2); p('#b84a3a', x + 30, 26, 1, 5); }
      for (const x of [78, 238]) { p('#ffd08a22', x - 14, 54, 31, 30); p('#ffd08a22', x - 8, 60, 19, 20); p('#e9dcc0', x, 74, 3, 12); p('#ffd08a', x, 69, 3, 5); p('#ff9a4a', x + 1, 70, 1, 3); }
      for (let i = 0; i < 7; i++) { const x = 98 + i * 19, up = i === 3 ? 6 : 0; p('#e9dcc0', x, 60 - up, 9, 24 + up); p('#c9c2ae', x, 60 - up, 2, 24 + up); p('#3a2a22', x + 4, 65 - up, 1, 14 + up); p('#5a3a2a', x - 1, 84, 11, 2); }
      p('#5a3a2a', 70, 86, 180, 5); p('#7a5a36', 70, 86, 180, 1); p('#3a2a22', 76, 91, 6, 15); p('#3a2a22', 238, 91, 6, 15); p('#4a3024', 82, 91, 156, 3);
      p('#8a6238', 82, 80, 8, 6); p('#6a6870', 85, 70, 1, 10); p('#9a98a0', 84, 64, 2, 6);
    }
    if (P.extra === 'ruin') {
      // 불탄 검당: 그을린 기둥 몇 개와 내려앉은 들보, 가는 연기
      for (const [x, t] of [[34, 70], [62, 58], [98, 76], [128, 64], [146, 82]]) { p('#1e1a1c', x, t, 4, HZ + 4 - t); p('#2e2628', x + 1, t, 1, HZ + 4 - t); }
      p('#1e1a1c', 30, 86, 76, 3); p('#2e2628', 30, 86, 76, 1); p('#1e1a1c', 96, 92, 56, 3);
      for (let i = 0; i < 34; i++) p('#2a2426', 26 + Math.floor(rnd(i + 3) * 130), HZ + Math.floor(rnd(i + 19) * 8), 4, 2);
      for (let i = 0; i < 18; i++) p('#6a6870', 60 + Math.floor(rnd(i + 5) * 60) + Math.floor(i / 3), 60 - i * 3, 2, 2);
      for (let x = 170; x < 320; x += 12) { if (rnd(x) > 0.4) p('#2a2426', x, 94, 2, 14); }
      p('#5a3e24', 268, 62, 4, 44); p('#1e1a1c', 268, 62, 4, 20);
      for (let i = 0; i < 40; i++) p('#f3f3f8', Math.floor(rnd(i + 51) * 320), HZ + 2 + Math.floor(rnd(i + 67) * 72), 3, 1);
    }
    if (P.extra === 'gate') {
      p('#3a1e22', 96, 30, 8, 78); p('#3a1e22', 216, 30, 8, 78); p('#8a2f35', 98, 30, 4, 78); p('#8a2f35', 218, 30, 4, 78);
      p('#22161c', 84, 24, 152, 8); p('#3a1e22', 76, 18, 168, 6); p('#22161c', 100, 40, 120, 4);
      p('#15121d', 138, 44, 44, 16); p('#e8e8f0', 150, 48, 20, 2); p('#e8e8f0', 154, 52, 12, 2); p('#e8e8f0', 158, 56, 4, 2);
      p('#f2b45a', 88, 50, 6, 8); p('#f2b45a', 226, 50, 6, 8); p('#b33a3a', 88, 49, 6, 1); p('#b33a3a', 226, 49, 6, 1);
    }
    if (P.extra === 'ash') {
      // 불탄 마을: 그을린 기둥과 무너진 지붕, 날리는 불티
      for (let i = 0; i < 7; i++) {
        const x = 14 + i * 46 + Math.floor(rnd(i + 2) * 14), hgt = 22 + Math.floor(rnd(i + 8) * 26);
        p('#1e1a1c', x, HZ - hgt + 4, 4, hgt); p('#2e2628', x + 1, HZ - hgt + 4, 1, hgt);
        if (i % 2) { p('#1e1a1c', x - 10, HZ - hgt + 8, 24, 3); p('#2e2628', x - 10, HZ - hgt + 8, 24, 1); }
      }
      p('#5a3e24', 150, 62, 5, 46); p('#3a2a1c', 146, 58, 13, 8); p('#1e1a1c', 148, 61, 2, 2); p('#1e1a1c', 154, 61, 2, 2);
      for (let i = 0; i < 46; i++) p(i % 3 ? '#ff9a4a' : '#ffd08a', Math.floor(rnd(i + 5) * 320), 20 + Math.floor(rnd(i + 41) * 120), 1, 1);
      for (let i = 0; i < 60; i++) p('#6a6264', Math.floor(rnd(i + 61) * 320), HZ + 3 + Math.floor(rnd(i + 77) * 70), 3, 1);
    }
    if (P.extra === 'vault') {
      // 무명각: 천장까지 쌓인 책과 문패, 한가운데 화로
      p('#161012', 0, 30, 320, 76);
      for (let c = 0; c < 2; c++) for (let r = 0; r < 9; r++) for (let k = 0; k < 14; k++) {
        const x = (c ? 204 : 6) + k * 8, y = 34 + r * 8, t = rnd(c * 300 + r * 20 + k);
        p(['#5a3a2a', '#6a5a3a', '#3a4654', '#7a3a35', '#4a4a3a'][Math.floor(t * 5)], x, y + (t > 0.8 ? 2 : 0), 6, t > 0.8 ? 5 : 7);
      }
      for (let r = 0; r < 9; r++) { p('#2a1e1c', 4, 41 + r * 8, 116, 1); p('#2a1e1c', 202, 41 + r * 8, 116, 1); }
      p('#2a2224', 142, 86, 36, 20); p('#3a3032', 138, 82, 44, 5);
      for (let i = 0; i < 26; i++) { const t = rnd(i + 13); p(t > 0.5 ? '#ff9a4a' : '#ffd08a', 144 + Math.floor(t * 32), 82 - Math.floor(rnd(i + 3) * 26), 2, 2); }
      p('#ffe9a8', 154, 74, 12, 8); p('#ff9a4a', 150, 78, 20, 5);
      p('#2c2424', 0, HZ, 320, 3);
    }
    if (P.extra === 'hall') {
      p('#101018', 0, 40, 320, 66);
      for (let x = 20; x < 320; x += 70) { p('#3a1e22', x, 34, 10, 74); p('#5c1e24', x + 2, 34, 4, 74); }
      p('#1e1e28', 130, 44, 60, 50); p('#e8e8f0', 146, 54, 28, 3); p('#e8e8f0', 152, 60, 16, 3); p('#e8e8f0', 157, 66, 6, 3); p('#b33a3a', 150, 76, 20, 2);
      for (const x of [56, 264]) { p('#5a3e24', x, 70, 2, 36); p('#f2b45a', x - 2, 62, 6, 8); p('#ffe9a8', x - 1, 58, 4, 5); p('#fff', x, 60, 2, 2); }
      p('#2a2630', 0, HZ, 320, 3);
    }
    if (P.mirror) { const m = mk(320, 180), mg = m.getContext('2d'); mg.translate(320, 0); mg.scale(-1, 1); mg.drawImage(cv, 0, 0); return m; }
    return cv;
  }

  // ---------- 작은 아이콘 (9×9) ----------
  const ICON = {
    atk:  ['......##.', '.....###.', '....###..', '...###...', '#.###....', '.###.....', '.##......', '#..#.....', '.........'],
    def:  ['.#######.', '.#######.', '.#######.', '.#######.', '.#######.', '..#####..', '..#####..', '...###...', '....#....'],
    skill:['....#....', '....#....', '..#.#.#..', '...###...', '#######..', '...###...', '..#.#.#..', '....#....', '....#....'],
    bond: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    buff: ['....#....', '...###...', '..#####..', '.#######.', '...###...', '...###...', '...###...', '...###...', '.........'],
    debuff: ['...###...', '...###...', '...###...', '...###...', '.#######.', '..#####..', '...###...', '....#....', '.........'],
    curse: ['..#####..', '.#######.', '.#.###.#.', '.#.###.#.', '.#######.', '..##.##..', '..#####..', '..#.#.#..', '.........'],
    drop: ['....#....', '....#....', '...###...', '...###...', '..#####..', '.#######.', '.#######.', '..#####..', '...###...'],
  };
  const iconCache = {};
  function icon(name, color) {
    const k = name + color; if (iconCache[k]) return iconCache[k];
    const cv = mk(9, 9), g = cv.getContext('2d'); g.fillStyle = color;
    (ICON[name] || ICON.skill).forEach((row, y) => { for (let x = 0; x < 9; x++) if (row[x] === '#') g.fillRect(x, y, 1, 1); });
    return (iconCache[k] = cv.toDataURL());
  }

  // 인물 그림: img/chars/ (PixelLab). 그림이 없는 인물만 코드로 그린다.
  const ART = ('seo_kneel seo_carry seo_still pro_father pro_wife seo_polish pro_torch seo_hold kid_haram_fear baby_lie hero_hurt kid_haram kid_haram_run kid_haram_ash wife_baby wife_block seo_draw hero haram soyul seok gu mae maeOld jangchil jangsun seorang eunseol dohyeon iseo cheolu seorae arang soha seonjae n_torch n_scribe n_mask n_bell n_three n_two n_guard n_sickle n_drum n_old n_one mumyeong janggu jangbaek gichan dalrae seoha mantong eunchae boreum hansol daesan jumo yeom bandit doyun doyunOld dojin chaser ' +
    'hobeop gwak heukrang patrol lancer hunter monk yeomun seolyeon swordsman sisters guard dart danmok baek').split(' ');
  const POOL = { m: [0, 1, 2, 3, 4, 5].map((i) => 'heir_m' + i), f: [0, 1, 2, 3, 4, 5].map((i) => 'heir_f' + i) };
  // 같은 이름으로 그림을 바꾸면 옛 그림이 남을 수 있어 버전을 붙인다
  const url = (n) => 'img/chars/' + n + '.webp?v=' + ((window.DATA || {}).VERSION || '');
  ART.concat(POOL.m, POOL.f).forEach((n) => { const i = new Image(); i.src = url(n); });
  function artFor(key) {
    const L = LOOKS[key];
    if (L && L.img) return url(L.img);
    if (ART.indexOf(key) >= 0) return url(key);
    if (!L) return null;
    // 예전 저장에서 만들어진 후계자: 머리 모양에 맞춰 늘 같은 그림을 고른다
    const set = POOL[['pony', 'buns', 'long'].indexOf(L.style) >= 0 ? 'f' : 'm'];
    let n = 0; for (let i = 0; i < key.length; i++) n = (n * 31 + key.charCodeAt(i)) % 997;
    return url(set[n % set.length]);
  }

  // 소품: 아침상(72×22), 땅에 꽂힌 그을린 검(10×26)
  const pCache = {};
  function prop(name) {
    if (pCache[name]) return pCache[name];
    let cv;
    if (name === 'table') {
      cv = mk(72, 22); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#8a6238', 2, 10, 68, 4); p('#a87a48', 2, 10, 68, 1); p('#5a3e24', 2, 14, 68, 1);
      for (const x of [6, 62]) { p('#5a3e24', x, 15, 4, 7); p('#7a5a36', x, 15, 1, 7); }
      for (const x of [8, 20, 32, 44, 56]) { p('#f3efe2', x, 6, 8, 4); p('#c9c2ae', x, 9, 8, 1); p('#ffffff', x + 1, 4, 6, 2); }
      p('#6f9a5a', 15, 8, 4, 2); p('#b84a3a', 27, 8, 4, 2); p('#6f9a5a', 39, 8, 4, 2); p('#e9dba6', 51, 8, 4, 2);
      for (const x of [11, 35, 59]) { p('#ffffffaa', x, 1, 1, 2); p('#ffffff77', x + 1, 0, 1, 1); }
    } else if (name === 'dinner') {
      // 저녁상: 네 사람 몫의 밥과 국, 가운데 구운 무, 등잔
      cv = mk(72, 30); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#8a6238', 2, 18, 68, 4); p('#a87a48', 2, 18, 68, 1); p('#5a3e24', 2, 22, 68, 1);
      for (const x of [6, 62]) { p('#5a3e24', x, 23, 4, 7); p('#7a5a36', x, 23, 1, 7); }
      for (const x of [5, 17, 47, 59]) { p('#f3efe2', x, 14, 8, 4); p('#c9c2ae', x, 17, 8, 1); p('#ffffff', x + 1, 12, 6, 2); p('#d9d2c0', x + 8, 16, 3, 1); p('#ffffffaa', x + 3, 8, 1, 3); p('#ffffff66', x + 4, 6, 1, 2); }
      p('#4a3a30', 28, 15, 16, 3); p('#6a5444', 28, 15, 16, 1); for (const x of [30, 35, 40]) { p('#f0e2c0', x, 13, 3, 2); p('#b8804a', x, 13, 3, 1); }
      p('#3a2a22', 35, 4, 2, 9); p('#5a4636', 33, 12, 6, 1); p('#ffd08a', 35, 1, 2, 3); p('#fff6d8', 35, 2, 1, 1); p('#ff9a4a', 36, 0, 1, 1);
    } else if (name === 'jokbo') {
      // 펴 놓은 족보: 낮은 서안, 붓과 벼루, 촛불. 마지막 칸은 비어 있다
      cv = mk(56, 30); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#6a4a2c', 0, 20, 56, 3); p('#8a6238', 0, 20, 56, 1); for (const x of [3, 49]) { p('#4a3220', x, 23, 4, 7); p('#6a4a2c', x, 23, 1, 7); }
      p('#2e3a5a', 7, 18, 34, 2); p('#f3ecd8', 8, 11, 16, 8); p('#f3ecd8', 24, 11, 16, 8); p('#c9c2ae', 23, 11, 2, 8); p('#e2d8bc', 8, 18, 32, 1);
      for (const x of [10, 13, 16, 19]) p('#3a2a22', x, 12, 1, 6); for (const x of [27, 30]) p('#3a2a22', x, 12, 1, 6); p('#8a8a8a', 33, 12, 1, 4);
      p('#b84a3a', 36, 13, 2, 4); p('#f3ecd8', 36, 14, 2, 2);
      p('#1e1a1c', 43, 17, 8, 3); p('#3a3438', 44, 17, 6, 1); p('#5a3e24', 44, 9, 1, 8); p('#1e1a1c', 44, 16, 1, 2);
      p('#e9dcc0', 2, 12, 3, 8); p('#ffd08a', 2, 8, 3, 4); p('#fff6d8', 3, 9, 1, 2); p('#ff9a4a', 3, 7, 1, 1);
    } else if (name === 'ledger') {
      // 찬장 위 외상 장부: 맨 아래 한 줄만 다른 먹빛
      cv = mk(48, 30); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#5a3a2a', 0, 26, 48, 3); p('#7a5a36', 0, 26, 48, 1); p('#3a2a22', 4, 29, 3, 1); p('#3a2a22', 41, 29, 3, 1);
      p('#4a3024', 6, 3, 36, 23); p('#f3ecd8', 8, 4, 16, 21); p('#f3ecd8', 25, 4, 15, 21); p('#c9c2ae', 24, 4, 1, 21); p('#e2d8bc', 8, 24, 32, 1);
      for (let i = 0; i < 6; i++) { p('#4a4038', 10, 6 + i * 3, 8 + (i * 3) % 5, 1); p('#4a4038', 20, 6 + i * 3, 2, 1); }
      for (let i = 0; i < 4; i++) { p('#4a4038', 27, 6 + i * 3, 7 + (i * 2) % 4, 1); p('#4a4038', 36, 6 + i * 3, 2, 1); }
      p('#1a2a5a', 27, 20, 2, 1); p('#1a2a5a', 30, 20, 1, 1); p('#1a2a5a', 32, 20, 6, 1); p('#1a2a5a', 28, 21, 1, 1);
      p('#b84a3a', 4, 2, 1, 8); p('#b84a3a', 3, 9, 3, 2);
    } else if (name === 'hen') {
      cv = mk(14, 12); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#f3efe2', 2, 4, 9, 5); p('#f3efe2', 1, 3, 3, 3); p('#f3efe2', 9, 1, 3, 5); p('#d9d2c0', 3, 7, 7, 2); p('#c9c2ae', 0, 2, 2, 2);
      p('#c8401a', 10, 0, 2, 1); p('#c8401a', 11, 4, 1, 2); p('#d9a441', 12, 2, 2, 1); p('#15121d', 10, 2, 1, 1);
      p('#d9a441', 5, 9, 1, 3); p('#d9a441', 8, 9, 1, 3); p('#d9a441', 4, 11, 1, 1); p('#d9a441', 9, 11, 1, 1);
    } else {
      cv = mk(10, 26); const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      p('#3a2a22', 4, 0, 2, 5); p('#15121d', 4, 1, 2, 1); p('#15121d', 4, 3, 2, 1); p('#5a5048', 1, 5, 8, 2);
      p('#4a4a54', 4, 7, 2, 17); p('#8a8a94', 4, 7, 1, 9); p('#1e1a1c', 5, 12, 1, 6); p('#1e1a1c', 4, 18, 1, 4);
      p('#2a2426', 1, 24, 8, 2);
    }
    return (pCache[name] = cv.toDataURL());
  }

  const fCache = {}, bCache = {};
  window.Sprites = {
    LOOKS,
    fighter(key) { return artFor(key) || fCache[key] || (fCache[key] = drawFighter(key).toDataURL()); },
    POOL,
    bg(kind) { return bCache[kind] || (bCache[kind] = drawBg(kind).toDataURL()); },
    icon, prop,
  };
})();
