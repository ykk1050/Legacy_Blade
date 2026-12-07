// 대를 잇는 검: 화면 흐름 (제목 → 수련 → 원정 → 갈림길 → 계승 → 2대 → 결말 → 족보)
(function () {
  const D = window.DATA, E = window.Engine, SP = window.Sprites, ST = window.STORY, SFX = window.SFX;
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), scene = $('#scene'), topbar = $('#topbar'), modal = $('#modal');

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  let lowFx = store('dik_lowfx') === '1';

  // 새 버전 확인: 브라우저가 옛 index.html을 붙들고 있어도, 서버의 최신 버전을 캐시 없이 읽어 다르면 새 주소로 다시 연다.
  // 시작 화면에서만, 같은 버전에 대해 한 번만 다시 연다(되풀이 방지).
  (function checkUpdate() {
    try {
      fetch('js/data.js?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((t) => {
        const m = t.match(/VERSION = '(v[\d.]+)'/);
        if (!m || m[1] === D.VERSION || !scene.classList.contains('title')) return;
        let tried = null; try { tried = sessionStorage.getItem('dik_upd'); } catch (e) { return; }
        if (tried === m[1]) return;
        sessionStorage.setItem('dik_upd', m[1]);
        location.replace(location.pathname + '?v=' + m[1].slice(1));
      }).catch(() => {});
    } catch (e) { /* 확인하지 못해도 게임은 그대로 한다 */ }
  })();
  const sleep = (ms) => new Promise((r) => setTimeout(r, lowFx ? ms * 0.6 : ms));
  const pickN = (arr, n) => E.shuffle(arr.slice(), Math.random).slice(0, n);

  // ---------- 화면 맞춤 ----------
  function fit() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit); fit();
  document.addEventListener('pointerdown', () => { SFX.init(); BGM.init(); }, { passive: true });
  // 지금 쓰는 것이 마우스인지 손가락인지(카드 설명을 띄우는 방식이 다르다)
  let PTR = window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';
  document.addEventListener('pointerdown', (ev) => { PTR = ev.pointerType === 'mouse' ? 'mouse' : 'touch'; }, true);
  document.addEventListener('click', () => BGM.init(), true); // 사파리는 click에서 소리가 켜지는 일이 있다
  document.addEventListener('click', (ev) => { if (ev.target.closest('button,.card,.opt,a')) SFX.play('click'); }, true);

  // ---------- 상태와 저장 ----------
  let S = null;
  function mkHero(look, name, trait) {
    return { look, name, trait, hp: D.HERO_HP, maxHp: D.HERO_HP, deck: D.STARTER.slice(), deeds: [] };
  }
  function newGame() {
    S = { log: [], gen: 1, at: 'prologue', hero: mkHero('hero', '연서진', null), bondGu: 0, mae: false, killed: null, bossWin: false, lineage: [], ending: null };
  }
  function save() { store('dik_save', JSON.stringify(S)); }

  // ---------- 대화 기록 ----------
  const LOG_MAX = 500;
  // 보여 줄 때의 이름과 글을 그대로 남긴다(대가 바뀌어도 1대의 말이 그대로 남게).
  function logAdd(name, text, kind) {
    if (!S) return;
    S.log = S.log || [];
    S.log.push({ n: name, t: text, k: kind || '' });
    if (S.log.length > LOG_MAX) S.log.splice(0, S.log.length - LOG_MAX);
  }
  // 'h'=지금 주인공, 'r'=검을 받지 못한 동기(3장)
  function whoKey(who) { return who === 'h' ? S.hero.look : who === 'r' ? S.rival.look : who === 'p' ? S.lineage[S.lineage.length - 1].look : who === 'm' ? mate().look : who === 's1' ? sides()[0] : who === 's2' ? sides()[1] : who; }
  function speaker(who) {
    if (who === 'n') return '';
    return who === 'h' ? S.hero.name : who === 'r' ? S.rival.name : who === 'p' ? S.lineage[S.lineage.length - 1].name : SP.LOOKS[whoKey(who)].name;
  }
  function logModal(list) {
    const w = h('div', 'loglist');
    const log = Array.isArray(list) ? list : (S && S.log) || [];
    if (!log.length) w.appendChild(h('div', 'lg narr', '아직 남은 대화가 없다.'));
    log.forEach((e) => {
      const row = h('div', 'lg ' + (e.k || (e.n ? '' : 'narr')));
      if (e.n) row.appendChild(h('span', 'lgname', e.n));
      row.appendChild(h('span', 'lgtext', e.t));
      w.appendChild(row);
    });
    openModal('대화 기록', w);
    w.scrollTop = w.scrollHeight;
  }
  function load() { try { const s = JSON.parse(store('dik_save')); if (!(s && s.hero && s.at)) return null; fixOld(s); return s; } catch (e) { return null; } }
  // 예전 저장에 남은 옛 기록 문구를 지금 문구로 맞춘다
  function fixOld(s) { const f = (d) => d.replace('오른팔을 잃음', '왼팔을 못 쓰게 됨'); [s.hero].concat(s.lineage || []).forEach((g) => { if (g && g.deeds) g.deeds = g.deeds.map(f); }); }

  function josa(w, pair) {
    const c = w.charCodeAt(w.length - 1);
    const has = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0;
    const m = { '은는': ['은', '는'], '이가': ['이', '가'], '을를': ['을', '를'], '과와': ['과', '와'] }[pair];
    return w + (has ? m[0] : m[1]);
  }
  function fmt(t) {
    const P = S.hero.pcall || (S.hero.look === 'seok' ? '스승님' : '아버지');
    const PN = S.lineage.length ? S.lineage[S.lineage.length - 1].name : '';
    const sd = sides(), mt = mate();
    const W = { H: S.hero.name, PN, P, R: S.rival ? S.rival.name : '', X: D.HEIRS[xKey()].name, A: S.ancName || '', M: mt ? mt.name : '', S1: sd[0] ? SP.LOOKS[sd[0]].name : '', S2: sd[1] ? SP.LOOKS[sd[1]].name : '' };
    return t.replace(/\{(H|PN|P|R|X|A|M|S1|S2)(?::([^}]+))?\}/g, (m, k, j) => (j ? josa(W[k], j) : W[k]));
  }
  // 1대 때 검을 받지 못한 아이(3장에서 이름이 불린다)
  function xKey() { const g2 = S.lineage[1] || (S.gen === 2 ? S.hero : null); return g2 && g2.look === 'seok' ? 'soyul' : 'seok'; }

  // ---------- 공통 부품 ----------
  const TYPE_ICON = { atk: ['atk', '#ffd9c2'], def: ['def', '#cfe6ff'], skill: ['skill', '#e9dba6'], curse: ['curse', '#d9c2ff'] };
  // 싸움 중에는 힘·약화·적의 취약이 반영된 피해를 보여 준다. 기본 수치와 다르면 (기본+늘어난 만큼)을 덧붙인다.
  function descMarked(id, b) {
    const now = E.describe(id, b);
    if (!b) return now;
    const base = (E.describe(id).match(/피해 (\d+)/) || [])[1];
    // 예: 피해 9 (6+3), 피해 4 (6-2)
    return now.replace(/피해 (\d+)/, (m, n) => (base == null || +n === +base ? m : '피해 ' + n + ' <em class="' + (+n > +base ? 'up' : 'down') + '">(' + base + (+n > +base ? '+' + (n - base) : '-' + (base - n)) + ')</em>'));
  }
  function cardEl(id, b) {
    const c = D.CARDS[id];
    const el = h('div', 'card t-' + c.type + (c.kind ? ' special' : ''));
    const ic = c.kind === '인연' ? ['bond', '#ffc2d4'] : TYPE_ICON[c.type];
    el.innerHTML =
      '<div class="cost">' + (c.unplayable ? '✕' : c.cost) + '</div>' +
      '<div class="cname' + (c.name.length > 6 ? ' long' : '') + '">' + c.name + '</div>' +
      '<img class="cicon" alt="" src="' + SP.icon(ic[0], ic[1]) + '">' +
      '<div class="cdesc">' + descMarked(id, b) + '</div>' +
      (c.kind ? '<div class="ckind">' + c.kind + '</div>' : '');
    return el;
  }
  function setScene(cls, bg) {
    scene.className = cls || '';
    scene.innerHTML = '';
    // 장면에 맞는 곡. 싸움 곡은 battle()에서 상대에 따라 고른다.
    if (cls !== 'battle') BGM.play(cls === 'title' || cls === 'lineage' || cls === 'cine' ? 'title' : 'road');
    if (bg) { const b = h('div', 'bg'); b.style.backgroundImage = 'url(' + SP.bg(bg) + ')'; scene.appendChild(b); }
  }
  // 주인공이 타고난 능력(기질). from: 'parent'=부모에게서, 'spouse'=혼인으로 받은 능력
  const FROM = { parent: '부모에게서 받은 능력', spouse: '혼인으로 받은 능력', both: '부모와 혼인 양쪽에서 받은 능력' };
  function traitOf(hero) { return hero && hero.trait && D.TRAITS && D.TRAITS[hero.trait] ? D.TRAITS[hero.trait] : null; }
  function traitLine(hero) {
    const T = traitOf(hero);
    return T ? T.name + ' · ' + T.text + (FROM[hero.from] ? ' (' + FROM[hero.from] + ')' : '') : '';
  }
  function refreshTop() {
    if (!S || scene.classList.contains('title')) { topbar.hidden = true; return; }
    topbar.hidden = false;
    $('#topInfo').textContent = S.gen + '대 · ' + S.hero.name + ' · 체력 ' + S.hero.hp + '/' + S.hero.maxHp + (traitOf(S.hero) ? ' · ' + traitOf(S.hero).name : '') + (S.aid ? ' · 동행 ' + aidName() : '');
  }

  function openModal(title, body, buttons) {
    modal.innerHTML = '';
    const box = h('div', 'mbox');
    box.appendChild(h('h2', '', title));
    if (typeof body === 'string') box.appendChild(h('div', 'mbody', body)); else { body.classList.add('mbody'); box.appendChild(body); }
    const row = h('div', 'mrow');
    (buttons || [{ label: '닫기' }]).forEach((bt) => {
      const b = h('button', 'btn' + (bt.sub ? ' sub' : ''), bt.label);
      b.onclick = () => { if (!bt.keep) closeModal(); if (bt.fn) bt.fn(); };
      row.appendChild(b);
    });
    box.appendChild(row);
    modal.appendChild(box); modal.hidden = false;
  }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; }
  modal.addEventListener('click', (ev) => { if (ev.target === modal) closeModal(); });

  function deckModal() {
    const wrap = h('div');
    const tip = h('div', 'ptip dtip'); tip.hidden = true;
    const sect = (title, ids) => {
      wrap.appendChild(h('div', 'dsect', title + ' (' + ids.length + '장)'));
      const g = h('div', 'dgrid');
      ids.slice().sort((a, b) => Object.keys(D.CARDS).indexOf(a) - Object.keys(D.CARDS).indexOf(b)).forEach((id) => {
        const c = cardEl(id);
        // 카드를 누르면 위쪽에 설명이 뜬다. 같은 카드를 다시 누르면 닫힌다.
        c.onclick = () => {
          const on = !c.classList.contains('sel');
          modal.querySelectorAll('.card.sel').forEach((k) => k.classList.remove('sel'));
          tip.hidden = !on;
          if (on) { c.classList.add('sel'); tip.innerHTML = cardTip(id, B && B.b); }
        };
        g.appendChild(c);
      });
      wrap.appendChild(g);
    };
    if (traitOf(S.hero)) wrap.appendChild(h('div', 'dtrait', '타고난 능력: ' + traitLine(S.hero)));
    if (B) { sect('뽑을 더미', B.b.draw); sect('버린 더미', B.b.discard); if (B.b.exhaust.length) sect('소멸', B.b.exhaust); }
    else sect('덱', S.hero.deck);
    openModal(S.hero.name + '의 덱', wrap);
    modal.querySelector('.mbox').classList.add('withtip'); modal.appendChild(tip);
  }
  function settingsModal() {
    const w = h('div', 'setlist');
    const tog = (label, get, set) => {
      const b = h('button', 'btn sub wide');
      const paint = () => { b.textContent = label + ': ' + (get() ? '켜짐' : '꺼짐'); };
      b.onclick = () => { set(!get()); paint(); }; paint(); w.appendChild(b);
    };
    tog('효과음', () => SFX.isOn(), (v) => SFX.setOn(v));
    tog('배경음악', () => BGM.isOn(), (v) => BGM.setOn(v));
    tog('효과 줄이기', () => lowFx, (v) => { lowFx = v; store('dik_lowfx', v ? '1' : '0'); document.body.classList.toggle('lowfx', v); });
    if (S) {
      const t = h('button', 'btn sub wide', '처음 화면으로 (저장은 남음)');
      t.onclick = () => location.reload();
      w.appendChild(t);
    }
    w.appendChild(h('div', 'credit', '<a href="credits.html" target="_blank" rel="noopener">출처와 라이선스</a> · Created by gamtudyssam using AI · ' + D.VERSION));
    openModal('설정', w);
  }
  function helpModal() {
    openModal('싸우는 법',
      '<p><b>' + (PTR === 'mouse' ? '카드에 마우스를 올리면 설명이 뜨고, 누르면 쓴다.' : '카드를 누르면 설명이 뜨고, 한 번 더 누르면 쓴다.') + '</b> 왼쪽 위 숫자만큼 <b>기</b>가 든다. 기는 매 턴 3.</p>' +
      '<p><b>방어</b>: 내 다음 턴이 올 때까지 피해를 막는다.</p>' +
      '<p><b>힘</b>: 공격 한 번마다 피해 +1.</p>' +
      '<p><b>취약</b>: 받는 피해 1.5배. <b>약화</b>: 주는 피해가 4분의 1 줄어든다.</p>' +
      '<p><b>출혈</b>: 턴이 시작될 때 그 수만큼 체력을 잃고, 1 줄어든다.</p>' +
      '<p><b>소멸</b>: 이번 싸움에서 한 번만 쓸 수 있다.</p>' +
      '<p>적 머리 위 그림은 <b>적이 다음에 할 일</b>이다. 칼은 공격, 방패는 방어.</p>' +
      '<p>쓰러져도 끝이 아니다. 검은 다음 대가 잇는다.</p>');
  }
  $('#btnDeck').onclick = deckModal;
  $('#btnLog').onclick = () => logModal();
  $('#btnBond').onclick = bondModal;
  $('#btnSet').onclick = settingsModal;
  document.body.classList.toggle('lowfx', lowFx);

  // ---------- 대사 ----------
  function dialog(lines, bg, prop) {
    return new Promise((done) => {
      setScene('dialog', bg || 'home'); refreshTop();
      if (prop) { const art = prop.indexOf('art:') === 0; const t = h('img', 'dprop' + (art ? ' critter' : '')); t.alt = ''; t.src = art ? fig(prop.slice(4)) : SP.prop(prop); scene.appendChild(t); }
      // 이 장면에 나오는 모두를 처음부터 좌우에 세워 두고, 말하는 쪽만 밝히고 나머지는 그림자로 가라앉힌다.
      const keyOf = whoKey;
      const cast = [];
      lines.forEach((l) => { if (l[0] !== 'n' && !cast.includes(keyOf(l[0]))) cast.push(keyOf(l[0])); });
      const isAlly = (k) => !(S.rival && k === S.rival.look && S.gen === 6 && !S.rec) && (SP.LOOKS[k].ally || ['hero', 'haram', 'soyul', 'seok', 'gu', 'mae', 'doyunOld'].includes(k));
      let L = cast.filter(isAlly), R = cast.filter((k) => !isAlly(k));
      if (cast.length > 1 && (!L.length || !R.length)) { const all = L.length ? L : R; const m = Math.ceil(all.length / 2); L = all.slice(0, m); R = all.slice(m); }
      const portOf = {};
      // 인원이 많으면 크기를 줄여 서로 겹치지 않게 한다(양쪽 합쳐 1200px 안에 나란히).
      const size = Math.min(384, Math.floor(1200 / Math.max(1, L.length + R.length)));
      [[L, 'left'], [R, 'right']].forEach(([arr, side]) => {
        arr.forEach((k, idx) => {
          const p = h('img', 'port ' + side + ' dim'); p.alt = ''; p.src = fig(k);
          p.style.width = p.style.height = size + 'px';
          p.style[side] = (40 + idx * size) + 'px';
          scene.appendChild(p); portOf[k] = p;
        });
      });
      const ports = Object.values(portOf);
      const box = h('div', 'dbox'); const name = h('div', 'dname'); const text = h('div', 'dtext'); const hint = h('div', 'dhint', '▼');
      box.append(name, text, hint); scene.appendChild(box);
      const skip = h('button', 'btn sub skip', '건너뛰기 ≫'); scene.appendChild(skip);
      let i = -1, typing = null, full = '';
      function show() {
        i++;
        if (i >= lines.length) { cleanup(); done(); return; }
        const who = lines[i][0]; full = fmt(lines[i][1]);
        const key = whoKey(who);
        if (who === 'n') {
          box.classList.add('narr'); name.textContent = '';
          ports.forEach((p) => p.classList.add('dim'));
        } else {
          box.classList.remove('narr');
          ports.forEach((p) => p.classList.toggle('dim', p !== portOf[key]));
          name.textContent = speaker(who);
        }
        logAdd(speaker(who), full);
        text.textContent = ''; let n = 0;
        clearInterval(typing);
        typing = setInterval(() => { n += 1; text.textContent = full.slice(0, n); if (n >= full.length) { clearInterval(typing); typing = null; } }, lowFx ? 8 : 22);
        SFX.play('page');
      }
      function adv() { if (typing) { clearInterval(typing); typing = null; text.textContent = full; } else show(); }
      function key(ev) { if ((ev.key === ' ' || ev.key === 'Enter') && modal.hidden) { ev.preventDefault(); adv(); } }
      function cleanup() { clearInterval(typing); document.removeEventListener('keydown', key); }
      const tap = h('div', 'dtap'); scene.insertBefore(tap, skip); tap.addEventListener('click', adv);
      // 건너뛴 말도 기록에서 읽을 수 있게 남긴다.
      skip.onclick = () => { lines.slice(i + 1).forEach((l) => logAdd(speaker(l[0]), fmt(l[1]))); cleanup(); done(); };
      document.addEventListener('keydown', key);
      show();
    });
  }

  // ---------- 도입 장면(시네마틱): 위아래 검은 띠, 그림 몇 장, 한 줄씩 넘기는 글 ----------
  // 영상 대본의 'H'(지금 당주)·'R'(동기)과 {H}·{R}·{X}를 이번 판의 사람으로 채운다. pick 컷은 검을 받지 못한 아이에 따라 고른다.
  function castShots(shots) {
    const nm = (w) => (w === 'H' ? S.hero.name : w === 'R' ? S.rival.name : w);
    const sd = sides();
    const lk = (k) => (k === 'H' ? S.hero.look : k === 'R' ? S.rival.look : k === 'P' ? (parAlive() ? par().look : null) : k === 'M' ? (mate() ? mate().look : null) : k === 'S1' ? sd[0] || null : k === 'S2' ? sd[1] || null : k === 'HEN' ? (bv('hen3') ? 'hen_chicks' : 'epi_hen') : k);
    return shots.map((sh) => {
      sh = sh.pick ? sh.pick[xKey()] : sh;
      return Object.assign({}, sh, {
        actors: (sh.actors || []).filter((a) => !a.k || lk(a.k)).map((a) => Object.assign({}, a, a.k ? { k: lk(a.k) } : {}, a.who ? { who: nm(a.who) } : {})),
        lines: sh.lines.concat(sh.hen && bv('hen3') ? ST.epiHen : []).map((l) => (Array.isArray(l) ? [nm(l[0]), fmt(l[1])].concat(l.slice(2)) : fmt(l))),
      });
    });
  }
  function cine(shots) {
    return new Promise((done) => {
      const seen = []; // 이 영상에서 지나온 대사(처음 이야기 보기에서는 게임 기록이 없어서 따로 모은다)
      let si = 0, li = -1, typing = null, full = '', text = null, who = null, busy = false, faded = false, xf = false;
      const rnd = Math.random;
      function build() {
        const sh = shots[si];
        setScene('cine', sh.bg); topbar.hidden = true;
        if (sh.flames) for (let i = 0; i < (sh.flames[1] || 16); i++) {
          const f = h('i', 'cflame'); f.style.left = ((sh.flames[0] || 90) + i * 34 + rnd() * 10) + 'px'; f.style.height = (90 + rnd() * 190) + 'px'; f.style.animationDelay = -rnd() + 's'; scene.appendChild(f);
        }
        (sh.actors || []).forEach((a) => {
          const i = h('img', 'cact' + (a.sil ? ' sil' : '') + (a.cls ? ' ' + a.cls : sh.xfade && !a.sil ? ' xin' : '')); i.alt = '';
          i.src = a.prop ? SP.prop(a.prop) : fig(a.k); if (a.who) i.dataset.who = a.who; if (a.id) i.dataset.id = a.id;
          i.style.cssText = 'left:' + a.x + 'px;bottom:' + a.y + 'px;width:' + a.s + 'px;' + (a.flip ? '--f:-1;' : '');
          scene.appendChild(i);
        });
        (sh.torch || []).forEach((x) => { const t = h('i', 'ctorch ' + (sh.torchIn || 'in')); t.style.left = x + 'px'; scene.appendChild(t); });
        if (sh.tone) scene.appendChild(h('div', 'ctone ' + sh.tone));
        if (sh.fx) for (let i = 0; i < (lowFx ? 10 : 46); i++) {
          const d = h('i', 'c' + sh.fx), dur = 5 + rnd() * 6;
          d.style.left = (rnd() * 1340 - 20) + 'px'; d.style.animationDuration = dur + 's'; d.style.animationDelay = -rnd() * dur + 's';
          scene.appendChild(d);
        }
        scene.appendChild(h('div', 'lbar t')); scene.appendChild(h('div', 'lbar b'));
        text = h('div', 'ctext'); scene.appendChild(text); who = h('div', 'cwho'); scene.appendChild(who);
        scene.appendChild(h('div', 'dhint chint', '▼'));
        if (!sh.cut) scene.appendChild(h('div', 'cfade'));
        const tap = h('div', 'dtap'); tap.addEventListener('click', adv); scene.appendChild(tap);
        const skip = h('button', 'btn sub skip', '건너뛰기 ≫'); scene.appendChild(skip);
        const lg = h('button', 'btn sub clog', '대화 기록'); lg.onclick = () => logModal(seen); scene.appendChild(lg);
        skip.onclick = () => {
          shots.slice(si).forEach((s, k) => s.lines.slice(k ? 0 : li + 1).forEach((t) => (Array.isArray(t) ? logAdd(t[0], t[1]) : logAdd('', t))));
          cleanup(); done();
        };
      }
      function show() {
        li++;
        if (li >= shots[si].lines.length) {
          if (shots[si].out && !faded) {   // 서서히 암전한 뒤 다음 장면으로
            faded = true; busy = true; li--; scene.appendChild(h('div', 'cout'));
            setTimeout(() => { busy = false; show(); }, lowFx ? 300 : 2600); return;
          }
          const nx = shots[si + 1];
          if (nx && nx.xfade && !xf) {   // 인물이 바뀌는 컷: 앞 그림을 먼저 내보낸다
            xf = true; busy = true; li--; scene.querySelectorAll('.cact:not(.sil)').forEach((e) => e.classList.add('xout'));
            setTimeout(() => { show(); }, lowFx ? 200 : 800); return;
          }
          faded = false; si++; li = 0; if (si >= shots.length) { cleanup(); done(); return; } build();
          if (xf) { xf = false; busy = true; setTimeout(() => { busy = false; }, lowFx ? 200 : 800); } else busy = false;
        }
        const ln = shots[si].lines[li], nm = Array.isArray(ln) ? ln[0] : '';
        full = Array.isArray(ln) ? ln[1] : ln; logAdd(nm, full); seen.push({ n: nm, t: full, k: '' }); who.textContent = nm;
        const acts = [...scene.querySelectorAll('.cact')];
        if (Array.isArray(ln) && ln[2] && ln[2].set) for (const id of Object.keys(ln[2].set)) acts.filter((e) => e.dataset.id === id).forEach((e) => { e.src = fig(ln[2].set[id]); });
        const has = nm && acts.some((e) => e.dataset.who === nm);   // 말하는 사람만 밝게, 해설일 때는 모두 밝게
        acts.forEach((e) => e.classList.toggle('dimd', !!has && e.dataset.who !== nm));
        let n = 0; text.textContent = '';
        clearInterval(typing);
        typing = setInterval(() => { n += 1; text.textContent = full.slice(0, n); if (n >= full.length) { clearInterval(typing); typing = null; } }, lowFx ? 10 : 38);
        SFX.play('page');
      }
      function adv() { if (busy) return; if (typing) { clearInterval(typing); typing = null; text.textContent = full; } else show(); }
      function key(ev) { if ((ev.key === ' ' || ev.key === 'Enter') && modal.hidden) { ev.preventDefault(); adv(); } }
      function cleanup() { clearInterval(typing); document.removeEventListener('keydown', key); }
      document.addEventListener('keydown', key);
      build(); show();
    });
  }

  function choice(titleText, opts, bg) {
    return new Promise((done) => {
      setScene('choice', bg); refreshTop();
      scene.appendChild(h('div', 'ctitle', titleText));
      const row = h('div', 'crow');
      opts.forEach((o, i) => {
        const b = h('button', opts.length > 2 ? 'opt pic' : 'opt big', (o.img ? '<img alt="" src="' + fig(o.img) + '">' : '') + '<b>' + o.label + '</b><span>' + o.sub + '</span>');
        b.onclick = () => { logAdd('', '▶ ' + titleText + ' — ' + o.label, 'pickline'); done(i); };
        row.appendChild(b);
      });
      scene.appendChild(row);
    });
  }

  // 카드 고르기. need장을 고르면 끝. allowSkip이면 건너뛸 수 있다.
  function cardPick(titleText, ids, need, allowSkip, bg) {
    return new Promise((done) => {
      setScene('pick', bg || 'home'); refreshTop();
      scene.appendChild(h('div', 'ctitle', titleText));
      const row = h('div', 'prow'); const chosen = new Set();
      const ok = h('button', 'btn', '선택 완료'); ok.disabled = true;
      const tip = h('div', 'ptip'); tip.hidden = true; let shown = -1;
      ids.forEach((id, i) => {
        const c = cardEl(id);
        c.onclick = () => {
          // 카드를 누르면 설명이 아래에 뜬다. 한 장만 고르는 곳은 한 번 더 눌러야 고른다.
          if (need === 1) {
            if (shown === i) { done([id]); return; }
            shown = i;
            [...row.children].forEach((k, j) => k.classList.toggle('sel', j === i));
            ok.disabled = false;
            tip.innerHTML = cardTip(id) + '<div class="phint">한 번 더 누르거나 아래 [선택 완료]를 누르면 고른다</div>'; tip.hidden = false;
            return;
          }
          if (chosen.has(i)) chosen.delete(i); else if (chosen.size < need) chosen.add(i);
          c.classList.toggle('sel', chosen.has(i));
          ok.disabled = chosen.size !== need;
          if (chosen.has(i)) { tip.innerHTML = cardTip(id); tip.hidden = false; } else tip.hidden = true;
        };
        row.appendChild(c);
      });
      scene.appendChild(row);
      const foot = h('div', 'pfoot');
      ok.onclick = () => done(need === 1 ? [ids[shown]] : [...chosen].map((i) => ids[i])); foot.appendChild(ok);
      if (allowSkip) { const s = h('button', 'btn sub', '익히지 않는다'); s.onclick = () => done([]); foot.appendChild(s); }
      scene.appendChild(foot); scene.appendChild(tip);
    });
  }

  // ---------- 수련 ----------
  // ---------- 계절: 한 계절에 세 가지 일을 한다(수련 + 식구들과 보내는 일) ----------
  const MONTH = ['첫째 달', '둘째 달', '셋째 달'];
  function parentFell() { const l = S.lineage[S.lineage.length - 1]; return !l || l.deeds.some((d) => /쓰러|돌아오지 못/.test(d)); }
  function bondAlt(B) { return (B.alt === 'parent' && parentFell()) || (B.alt === 'father' && !S.bossWin) || (B.alt === 'rec' && !S.rec); }
  function bondView(k) {
    const B = D.BONDS[k];
    const who = B.who === 'sib' ? Object.keys(D.HEIRS).find((x) => x !== S.hero.look) : whoKey(B.who);
    return { name: fmt(B.need === 'mate' ? D.MATE_ACT[S.spouseKey][0] : bondAlt(B) && B.nameAlt ? B.nameAlt : B.name), text: B.text, who };
  }
  function bondLines(k) {
    if (k === 'g3_seo2' && bv('seorang2')) return ST.bond.g3_seo2b;
    if (D.BONDS[k].need === 'mate') return ST.mate[S.spouseKey];
    const v = ST.bond[k];
    if (Array.isArray(v)) return v;
    if (v.alive) return parentFell() ? v.fell : v.alive;
    if (v.won) return S.bossWin ? v.won : v.dead;
    if (v.rec) return S.rec ? v.rec : v.noRec;
    return v[S.hero.look] || v.haram;
  }
  function pickActivity(season, opts, n) {
    return new Promise((done) => {
      setScene('train', 'home'); refreshTop();
      scene.appendChild(h('div', 'ctitle', season.name + ' · ' + MONTH[n] + ' (' + (n + 1) + '/' + D.SEASON_SLOTS + ') · 무엇을 하며 보낼까'));
      const row = h('div', 'crow grid');
      opts.forEach((k) => {
        let b, name;
        if (D.BONDS[k]) {
          const v = bondView(k); name = v.name;
          b = h('button', 'opt act bond', '<img alt="" src="' + fig(v.who) + '"><div><em>함께</em><b>' + v.name + '</b><span>' + v.text + bondPlus(whoOf(k)) + '</span></div>');
        } else {
          const T = D.TRAININGS[k]; name = T.name;
          const col = { atk: '#ffd9c2', def: '#cfe6ff', bond: '#ffc2d4', skill: '#e9dba6' }[T.icon];
          b = h('button', 'opt act', '<img class="ic" alt="" src="' + SP.icon(T.icon, col) + '"><div><b>' + T.name + '</b><span>' + T.text + bondPlus(whoOf(k)) + '</span></div>');
        }
        b.onclick = () => { logAdd('', '▶ ' + season.name + ' ' + MONTH[n] + ' — ' + name, 'pickline'); done(k); };
        row.appendChild(b);
      });
      scene.appendChild(row);
      // 고를 일이 세 줄이 되면 아래 주인공 그림 자리까지 쓴다
      if (opts.length <= 6) { const me = h('img', 'trainme'); me.alt = ''; me.src = fig(S.hero.look); scene.appendChild(me); }
    });
  }
  // ---------- 인연: 인물마다 함께 보낸 시간이 쌓이고, 단계에 닿으면 그 사람과의 장면이 열린다 ----------
  // 1대가 싸움에서 돌아온 뒤로는 다친 모습의 그림을 쓴다
  // 세월이 흐른 사람은 나이 든 그림으로: 대를 물린 앞 가주와 그 짝(3대부터), 그리고 6대 때의 5대 동기. 족보 화면은 young=true로 그때 모습을 쓴다.
  function aged(k) {
    if (!S || !S.hero || S.gen < 3 || !S.lineage || !S.lineage.length) return false;
    const p = par();
    if (k === p.look) return parAlive();
    if (D.HEIRS[k]) return true;   // 1대의 아이들은 3대부터는 윗세대다
    const sp = S.spouseKey && D.SPOUSES[S.spouseKey];
    if (sp && k === sp.look && p.deeds.some((d) => /혼인함/.test(d) && d.indexOf(sp.name) >= 0)) return true;
    return S.gen === 6 && !!S.rival && k === S.rival.look;
  }
  function fig(k, young) {
    if (k === 'hero' && S && S.bossWin) return SP.fighter('hero_hurt');
    if (!young && aged(k)) return SP.fighter(((SP.LOOKS[k] || {}).img || k) + '_old');
    return SP.fighter(k);
  }
  function bondStore() { if (!S.bond) S.bond = Object.assign({}, S.kid || {}); if (!S.bev) S.bev = {}; return S.bond; }
  // 앞 가주('par'): 살아서 집에 있을 때만 인연이 쌓인다. 대가 바뀌면 새 사람이므로 따로 센다.
  function par() { return S.lineage[S.lineage.length - 1]; }
  function parAlive() { return S.gen === 2 ? !!S.bossWin : S.gen > 2 && !parentFell(); }
  function sibs() { return Object.keys(D.HEIRS).filter((x) => x !== S.hero.look); }
  // 한 대에만 있는 인연: 앞 가주('par'), 그 짝('mate'), 검을 받지 못한 또래('s1','s2'). 대가 바뀌면 새 사람이므로 따로 센다.
  const GENK = ['par', 'mate', 's1', 's2'];
  // 앞 가주의 짝: 앞 가주가 돌아와 혼인했을 때만 집에 있다
  function mate() { return S.gen > 2 && S.spouseKey && parAlive() && par().deeds.some((d) => /혼인함/.test(d)) ? D.SPOUSES[S.spouseKey] : null; }
  // 이번 대에 검을 받지 못한 또래(5대의 동기는 따로 센다)
  function sides() {
    if (!S || S.gen < 3 || !S.looks) return [];
    return Object.keys(S.looks).filter((k) => k.indexOf('h' + S.gen + '_') === 0 && k !== S.hero.look && !(S.rival && k === S.rival.look)).sort();
  }
  function genHas(k) { return k === 'par' ? parAlive() : k === 'mate' ? !!mate() : k === 's1' ? !!sides()[0] : k === 's2' ? !!sides()[1] : true; }
  function genCnt(k) { return S.parGen === S.gen ? (bondStore()[k] || 0) : 0; }
  // 지금 할 수 있는 일인가(함께할 사람이 집에 있는가)
  function avail(a) { const B = D.BONDS[a]; return !B || !B.need || genHas(B.need); }
  // 그 일을 함께 하는 사람들
  function whoOf(a) {
    let ks = [];
    (D.BOND_WHO[a] || D.TRAIN_WHO[a] || []).forEach((k) => { ks = ks.concat(k === 'sibs' ? sibs() : k === 'sides' ? ['s1', 's2'] : [k]); });
    return ks.filter(genHas);
  }
  function bondN(k) {
    if (k === 'gu') return S.bondGu || 0;
    // 2대의 앞 가주는 1대다. 1대가 그 아이와 쌓은 정이 그대로 이어진다.
    if (GENK.includes(k)) return genCnt(k) + (k === 'par' && S.gen === 2 ? (bondStore()[S.hero.look] || 0) : 0);
    return bondStore()[k] || 0;
  }
  function bondBase(k) { return k === 'par' || k === 'mate' ? 2 : k === 's1' || k === 's2' ? 1 : 0; }   // 낳고 기른 정, 한집에서 자란 정은 처음부터 있다
  function bondLook(k) { return k === 'par' ? par().look : k === 'mate' ? mate().look : k === 's1' ? sides()[0] : k === 's2' ? sides()[1] : k === 'rival' ? S.rival.look : k === 'mae' && S.gen > 2 ? 'maeOld' : k === 'hen' ? 'epi_hen' : k; }
  function bondName(k) { return k === 'par' ? par().name : GENK.includes(k) ? SP.LOOKS[bondLook(k)].name : k === 'rival' ? (S.rival ? S.rival.name : '') : D.BOND_NAME[k]; }
  // 하트 칸 수: 그 사람과 열리는 단계가 깊을수록 칸이 많다(적어도 3칸)
  function bondTop(k) { return GENK.includes(k) ? bondBase(k) + 2 : Math.max(3, ...Object.keys(D.BOND_EV[k] || {}).map(Number)); }
  function bondLabel(k, n) { return D.BOND_LABEL[Math.min(n, GENK.includes(k) ? bondTop(k) : Math.max(4, bondTop(k)), D.BOND_LABEL.length - 1)]; }
  function bondPlus(keys) { return !keys || !keys.length ? '' : ' · ' + (keys.length > 1 ? (S.gen === 1 ? '아이들과' : '식구들과') : josa(bondName(keys[0]), '과와')) + ' 인연 +1'; }
  function bondEvOf(k, t) {
    const v = ST.bondEv[k] && ST.bondEv[k][t]; if (!v) return null;
    if (v.lines) return v;
    if (k === 'rival') return S.gen === 5 ? v.g5 : (S.gen === 6 && S.rec ? v.g6rec : null);
    return v['g' + S.gen] || v.later || null;
  }
  // 깊어진 인연이 뒷날 되돌아오는 대목(story6.js). 조건이 맞을 때만 대사를 내주고, 누구와의 일이었는지 적어 둔다.
  const bv = (q) => (S.bev || {})[q];
  function pay(id, who, cond) {
    if (!cond) return [];
    let v = ST.pay[id]; if (v && !Array.isArray(v)) v = v[xKey()];
    if (!v) return [];
    if (!S.paid) S.paid = {};
    if (who) S.paid[id] = who;
    return v;
  }
  function paidN(k) { return Object.keys(S.paid || {}).filter((q) => S.paid[q] === k).length; }
  async function bondUp(keys) {
    if (!keys || !keys.length) return;
    bondStore();
    keys.forEach((k) => {
      if (k === 'gu') S.bondGu = (S.bondGu || 0) + 1;
      else if (GENK.includes(k)) { if (S.parGen !== S.gen) { S.parGen = S.gen; GENK.forEach((q) => { S.bond[q] = 0; }); } S.bond[k] = (S.bond[k] || 0) + 1; }
      else S.bond[k] = (S.bond[k] || 0) + 1;
    });
    for (const k of keys) {
      if (GENK.includes(k)) { await genEv(k); continue; }
      if (D.HEIRS[k] && S.gen === 2) { await sibEv(k); continue; }
      const n = bondN(k), fx = (D.BOND_EV[k] || {})[n];
      if (!fx || S.bev[k + n] || (D.HEIRS[k] && S.gen !== 1)) continue;   // 아이들과의 장면은 1대의 일이다
      const ev = bondEvOf(k, n); if (!ev) continue;
      S.bev[k + n] = S.gen;   // 어느 대에 있었던 일인지 적어 둔다
      await dialog([['n', '♥ ' + josa(bondName(k), '과와') + '의 인연이 깊어졌다 — ' + bondLabel(k, n)]].concat(ev.lines), ev.bg || 'home', ev.art ? 'art:' + ev.art : null);
      S.hero.maxHp += fx.maxHp; S.hero.hp += fx.maxHp;
      if (n === 3) S.hero.deeds.push(josa(bondName(k), '과와') + ' 깊은 정을 나눔');
    }
  }
  // 깊어진 정이 여는 장면(story7.js). 한 대에만 있는 사람들과는 두 번 함께하면 열린다.
  async function deepen(k, tag, ev, label) {
    if (!ev || S.bev[tag]) return;
    S.bev[tag] = S.gen;
    await dialog([['n', '♥ ' + josa(bondName(k), '과와') + '의 인연이 깊어졌다 — ' + label]].concat(ev.lines), ev.bg || 'home');
    S.hero.maxHp += 2; S.hero.hp += 2;
    S.hero.deeds.push(josa(bondName(k), '과와') + ' 깊은 정을 나눔');
  }
  async function genEv(k) {
    const two = k === 'par' && S.gen === 2;   // 2대의 앞 가주는 1대: 어릴 때 쌓은 정까지 합쳐서 본다
    if (two ? bondN('par') < 3 : genCnt(k) < 2) return;
    const ev = k === 'mate' ? ST.mateEv[S.spouseKey] : (ST.genEv['g' + S.gen] || {})[k];
    await deepen(k, k + '2g' + S.gen, ev, bondLabel(k, bondN(k) + bondBase(k)));
  }
  async function sibEv(k) {
    if (bondN(k) < 3) return;
    await deepen(k, k + 'g2', (ST.sibEv[S.hero.look] || {})[k], bondLabel(k, bondN(k)));
  }
  // 떠나는 길에 식구들이 보태는 한마디(정이 깊어진 사람만)
  function sendoff() {
    const o = ST.sendoff['g' + S.gen]; if (!o) return [];
    const ls = [];
    ['par', 's1', 's2'].forEach((k) => { if (bv(k + '2g' + S.gen) && genHas(k) && o[k]) ls.push(o[k]); });
    if (bv('mate2g' + S.gen) && mate()) ls.push(ST.sendoff.mate);
    return ls.length ? [o.head].concat(ls) : [];
  }
  async function sendoffRun() {
    let so = sendoff();
    const head = (ST.sendoff['g' + S.gen] || {}).head;
    const egg = bondN('hen') >= 4, hen = pay('henSend', 'hen', !!bv('hen3')).concat(pay('henEgg', 'hen', egg));
    if (hen.length) so = (so.length ? so : head ? [head] : []).concat(hen);
    if (so.length) await dialog(so, 'door', hen.length ? 'art:epi_hen' : null);
    if (egg) S.hero.deck.push('henegg');
  }
  function seasonsOf(g) { return g === 1 ? D.SEASONS : g === 2 ? [D.SEASON_G2] : D['SEASONS_G' + g] || []; }
  // 지금 대에 함께 지내는 사람들(뒤에 나올 사람은 미리 보이지 않는다)
  function bondKeysNow() {
    const out = GENK.filter(genHas);
    seasonsOf(S.gen).forEach((se) => se.picks.concat(se.bonds || []).forEach((a) => whoOf(a).forEach((k) => {
      if (!out.includes(k) && (k !== 'rival' || S.rival)) out.push(k);
    })));
    // 2대: 함께 자란 형제와 매향도 여전히 한집에 산다
    if (S.gen === 2) sibs().concat('mae').forEach((k) => { if (!out.includes(k)) out.push(k); });
    return out;
  }
  function bondModal() {
    if (!S) return;
    bondStore();
    const w = h('div', 'bondlist'), now = bondKeysNow();
    const row = (k) => {
      const n = bondN(k), top = bondTop(k), t = Math.min(n + bondBase(k), top), p = paidN(k);
      return h('div', 'brow', '<img alt="" src="' + fig(bondLook(k)) + '"><b>' + bondName(k) + '</b><span class="hearts">' + '♥'.repeat(t) + '<i>' + '♥'.repeat(top - t) + '</i></span><em>' + bondLabel(k, n + bondBase(k)) + '</em><u>함께한 일 ' + n + (p ? ' · 이어진 일 ' + p : '') + '</u>');
    };
    now.forEach((k) => w.appendChild(row(k)));
    // 지난 대에 정을 붙였던 사람들: 그 인연이 뒷날 되돌아온 적이 있을 때만 보인다
    const past = Object.keys(D.BOND_NAME).filter((k) => !now.includes(k) && paidN(k) && !(S.gen === 2 && k === S.hero.look));
    if (past.length) { w.appendChild(h('p', 'bsub', '대를 건너 이어진 인연')); past.forEach((k) => w.appendChild(row(k))); }
    w.appendChild(h('p', 'bhint', '함께 시간을 보내면 정이 깊어진다. 깊어진 정은 그 사람과의 일을 만들고, 어떤 일은 먼 뒷날 다시 돌아온다.'));
    openModal('인연', w);
  }
  // 씨암탉 '대장군'과의 소동(story8.js): 쫓느냐 기다리느냐를 고르고, 고른 대로 바로 이어진다. 무엇을 골랐는지는 대마다 적어 둔다.
  async function henEvent() {
    const g = 'g' + S.gen, EV = ST.hen[g], H = S.hero;
    await dialog(((EV.known && bv('hen3')) ? EV.known : EV.lines).concat(EV.tail || []), EV.bg, 'art:' + EV.art);
    const c = await choice('대장군을 어찌할 것인가', EV.opts.map((o) => ({ label: o[0], sub: o[1] })), EV.bg);
    S.henWay = S.henWay || {}; S.henWay[g] = c;
    await dialog(EV.res[c], EV.bg, 'art:' + EV.art2[c]);
    if (c === 0) H.deck.push('chicken'); else { H.maxHp += 3; H.hp += 3; }
    H.deeds.push(EV.deed[c]);
  }
  async function doBond(k) {
    const f = D.BONDS[k].fx, H = S.hero;
    const B = D.BONDS[k];
    if (B.hen) { await henEvent(); await bondUp(whoOf(k)); return; }
    const bl = k === 'g5_mae' ? bondLines(k).concat(pay('maeRidge', 'mae', bv('mae3')), pay('maeSpoon', 'mae', bv('mae5'))) : bondLines(k);
    await dialog(bl, B.need === 'mate' ? D.MATE_ACT[S.spouseKey][1] : (bondAlt(B) && B.bgAlt) || B.bg || 'home');
    if (f.maxHp) { H.maxHp += f.maxHp; H.hp += f.maxHp; }
    if (f.card) H.deck.push(f.card);
    if (f.remove) { const i = H.deck.indexOf(f.remove); if (i >= 0) H.deck.splice(i, 1); }
    if (f.kid) { S.kid = S.kid || {}; S.kid[f.kid] = (S.kid[f.kid] || 0) + 1; }
    await bondUp(whoOf(k));
  }
  // 한 가지를 마칠 때마다 저장한다. 도중에 껐다 켜면 남은 일부터 이어진다.
  async function seasonRun(season) {
    const id = S.gen + ':' + season.name;
    if (!S.sea || S.sea.id !== id) S.sea = { id, done: [] };
    while (S.sea.done.length < D.SEASON_SLOTS) {
      const opts = season.picks.concat(season.bonds || []).filter((k) => !S.sea.done.includes(k) && avail(k));
      const key = await pickActivity(season, opts, S.sea.done.length);
      if (D.BONDS[key]) await doBond(key); else await doTraining(key, season);
      S.sea.done.push(key); save();
    }
    return S.sea.done;
  }
  async function doTraining(key, season) {
    const H = S.hero;
    // 1대 가을의 대련은 저녁까지 미루지 않고 고른 즉시 겨룬다.
    if (key === 'spar' && season === D.SEASONS[2]) {
      await dialog(ST.sparNow, 'home');
      H.deck.push('counter');
      await guSpar(); S.guSparDone = true;
      await bondUp(whoOf(key));
      return key;
    }
    if (key === 'chicken') { await henEvent(); await bondUp(whoOf(key)); return key; }
    const tbg = D.TRAININGS[key].bg || 'home';
    await dialog(ST.train[ST.train[key + S.gen] ? key + S.gen : key], tbg);
    if (key === 'shrine') {
      const anc = [S.lineage[0]].concat(pickN(S.lineage.slice(1), 2)), cid = (a) => 'anc_' + ancTrait(a);
      const c = await choice('어느 선대의 검을 닦을 것인가', anc.map((a) => ({ label: a.gen + '대 ' + a.name, sub: D.CARDS[cid(a)].name + '<br>' + E.describe(cid(a)), img: a.look })), 'home');
      H.deck.push(cid(anc[c])); S.ancName = anc[c].name;
      await dialog(ST.shrineGot, tbg);
    }
    if (key === 'ledger') { H.deck.push('ledger'); H.maxHp += 3; H.hp += 3; }
    if (key === 'pot') H.deck.push('bigpot');
    if (key === 'drill') { H.deck.push('formation'); H.maxHp += 4; H.hp += 4; }
    if (key === 'cook') H.deck.push('lid');
    if (key === 'seoSpar') { const got = await cardPick('서랑에게서 건진 한 수', pickN(D.RARE_POOL, 3), 1, false); H.deck.push(got[0]); }
    if (key === 'grave') { H.deck.push('ally'); H.maxHp += 3; H.hp += 3; }
    if (key === 'grave') { const gl = pay('guHalf', 'gu', bv('gu4') && !(S.paid || {}).guHalf).concat(pay('guShare', 'gu', bv('gu3') === 1 && !(S.paid || {}).guShare)); if (gl.length) await dialog(gl, tbg); }
    if (key === 'teach') { H.deck.push('read'); H.maxHp += 5; H.hp += 5; }
    if (key === 'sword') { const got = await cardPick('익힐 초식을 고른다', pickN(D.ATTACK_POOL, 3), 1, false); H.deck.push(got[0]); }
    if (key === 'inner') { H.maxHp += 8; H.hp += 8; }
    if (key === 'spar') H.deck.push('counter');
    if (key === 'drink') { H.deck.push('drunk'); H.deeds.push('주막 지붕 위에서 깨어남'); }
    if (key === 'herb') { S.mae = true; H.maxHp += 4; H.hp += 4; }
    if (key === 'copy') ['slash', 'guard'].forEach((id) => { const i = H.deck.indexOf(id); if (i >= 0) H.deck.splice(i, 1); });
    await bondUp(whoOf(key));
    return key;
  }

  async function rewardAndRest() {
    const H = S.hero;
    const heal = Math.min(H.maxHp - H.hp, Math.round(H.maxHp * (S.mae ? D.REST_HEAL_MAE : D.REST_HEAL)));
    H.hp += heal; SFX.heal();
    const msg = (S.mae ? '매향의 약으로 ' : '숨을 돌려 ') + '체력 +' + heal + ' · 싸움에서 배운 초식 하나를 익힌다';
    const got = await cardPick(msg, pickN(D.REWARD_POOL, 3), 1, true, 'road');
    if (got.length) H.deck.push(got[0]);
  }

  // ---------- 전투 ----------
  let B = null; // { b, view, busy, done }
  const POS = { p: { x: 374, y: 250 }, e: { x: 906, y: 250 } };

  function battle(enemyId) {
    return new Promise((done) => {
      const EN = D.ENEMIES[enemyId];
      setScene('battle', EN.bg);
      BGM.play(EN.boss ? 'boss' : 'battle');
      const r = E.newBattle({ hp: S.hero.hp, maxHp: S.hero.maxHp, deck: S.hero.deck, trait: S.hero.trait, aid: EN.spar ? null : S.aid }, enemyId, E.mkRng((Date.now() ^ (Math.random() * 1e9)) >>> 0));
      B = { b: r.b, busy: true, done, view: null };
      if (store('dik_test') === 'win') r.b.p.str = 99; // 점검 봇 전용(tools/bot.py win): 이기는 길을 끝까지 확인
      scene.innerHTML +=
        (S.aid && S.aidLook ? '<img class="buddy" alt="" src="' + fig(S.aidLook) + '">' : '') +
        '<div class="unit up" id="uP"><img class="spr" alt="" src="' + fig(S.hero.look) + '"></div>' +
        '<div class="unit ue' + (EN.boss ? ' boss' : '') + '" id="uE"><img class="spr" alt="" src="' + fig(EN.look) + '"></div>' +
        '<div class="hud hp" id="hudP"></div><div class="hud he" id="hudE"></div>' +
        '<div id="intent"></div>' +
        '<div id="energy"><span>기</span><b></b></div><div id="piles"></div>' +
        '<div id="hand"></div>' +
        '<button class="btn" id="endTurn">턴 넘기기</button>' +
        '<button class="btn sub" id="helpBtn" aria-label="싸우는 법">?</button>' +
        '<div id="floaters"></div><div id="banner"></div><div id="tip" hidden></div>';
      $('#endTurn').onclick = endTurn;
      $('#helpBtn').onclick = helpModal;
      syncView(); renderAll(); refreshTop();
      SFX.play('draw');
      (async () => {
        if (S.gen === 1 && enemyId === 'guSpar') {
          store('dik_help', '1'); helpModal();
          await new Promise((r) => { const t = setInterval(() => { if (modal.hidden) { clearInterval(t); r(); } }, 100); });
        }
        await banner(EN.name, 900);
        await playEvents(r.ev);
        B.busy = false; renderAll();
        if (S.gen === 1 && !store('dik_help')) { store('dik_help', '1'); helpModal(); }
      })();
    });
  }
  function syncView() {
    const b = B.b, c = (u) => ({ hp: u.hp, maxHp: u.maxHp, block: u.block, str: u.str, weak: u.weak, vuln: u.vuln, bleed: u.bleed });
    B.view = { p: c(b.p), e: c(b.e) };
  }
  function hudHtml(name, u, who) {
    const chips = [];
    if (u.block) chips.push('<i class="c-block" data-w="' + who + '" data-k="block" data-n="' + u.block + '">방어 ' + u.block + '</i>');
    if (u.str) chips.push('<i class="c-str" data-w="' + who + '" data-k="str" data-n="' + u.str + '">힘 ' + u.str + '</i>');
    if (u.weak) chips.push('<i class="c-bad" data-w="' + who + '" data-k="weak" data-n="' + u.weak + '">약화 ' + u.weak + '</i>');
    if (u.vuln) chips.push('<i class="c-bad" data-w="' + who + '" data-k="vuln" data-n="' + u.vuln + '">취약 ' + u.vuln + '</i>');
    if (u.bleed) chips.push('<i class="c-bleed" data-w="' + who + '" data-k="bleed" data-n="' + u.bleed + '">출혈 ' + u.bleed + '</i>');
    return '<div class="hname">' + name + '</div><div class="hbar' + (u.block ? ' shield' : '') + '"><div style="width:' + (100 * u.hp / u.maxHp) + '%"></div><span>' + u.hp + ' / ' + u.maxHp + '</span></div><div class="chips">' + chips.join('') + '</div>';
  }
  function renderUnits() {
    if (!B) return;
    $('#hudP').innerHTML = hudHtml(S.hero.name, B.view.p, 'p');
    $('#hudE').innerHTML = hudHtml(D.ENEMIES[B.b.enemyId].name, B.view.e, 'e');
    markChip();
  }
  function renderIntent() {
    const b = B.b, el = $('#intent');
    if (b.over) { el.innerHTML = ''; return; }
    const m = E.intent(b), parts = [];
    const ic = (n, c) => '<img alt="" src="' + SP.icon(n, c) + '">';
    if (m.atk != null) parts.push('<span class="i-atk" data-ik="atk">' + ic('atk', '#ffb0a0') + E.intentDmg(b) + (m.times > 1 ? '×' + m.times : '') + '</span>');
    if (m.block) parts.push('<span data-ik="block">' + ic('def', '#cfe6ff') + m.block + '</span>');
    if (m.str) parts.push('<span data-ik="str">' + ic('buff', '#ffe08a') + '힘+' + m.str + '</span>');
    if (m.weak) parts.push('<span data-ik="weak">' + ic('debuff', '#d9c2ff') + '약화</span>');
    if (m.vuln) parts.push('<span data-ik="vuln">' + ic('debuff', '#d9c2ff') + '취약</span>');
    if (m.bleed) parts.push('<span data-ik="bleed">' + ic('drop', '#ff9a9a') + '출혈</span>');
    if (m.wait) parts.push('<span data-ik="wait">망설인다</span>');
    el.innerHTML = parts.join(''); markChip();
  }
  function renderHand() {
    const b = B.b, hand = $('#hand');
    hand.innerHTML = ''; B.sel = -1; if (B.tipKey && B.tipKey[0] === 'c') hideTip();
    const n = b.hand.length, w = 150, gap = n > 6 ? Math.floor((900 - w) / (n - 1)) - w : 10;
    b.hand.forEach((id, i) => {
      const c = cardEl(id, b);
      c.style.marginLeft = i ? gap + 'px' : '0';
      if (!E.canPlay(b, i)) c.classList.add('no');
      c.onclick = () => {
        // 손가락: 첫 터치는 카드를 올리고 설명을 보이며, 올라온 카드를 다시 터치하면 쓴다. 마우스: 올리면 설명, 누르면 바로 쓴다.
        if (PTR !== 'mouse' && !B.busy && B.sel !== i) { selectCard(i); return; }
        playCard(i, c);
      };
      c.onpointerenter = (ev) => { if (ev.pointerType === 'mouse' && B && !B.busy) selectCard(i); };
      c.onpointerleave = (ev) => { if (ev.pointerType === 'mouse' && B && B.sel === i) hideTip(); };
      hand.appendChild(c);
    });
    $('#energy b').textContent = b.energy;
    $('#energy').classList.toggle('empty', b.energy === 0);
    $('#piles').textContent = '뽑을 카드 ' + b.draw.length + ' · 버린 카드 ' + b.discard.length;
    const et = $('#endTurn');
    et.disabled = B.busy || !!b.over;
    et.classList.toggle('glow', !B.busy && !b.hand.some((_, i) => E.canPlay(b, i)));
  }
  function renderAll() { renderUnits(); renderIntent(); renderHand(); }

  function floater(who, text, cls) {
    const f = h('div', 'float ' + (cls || ''), text);
    f.style.left = (POS[who].x + (Math.random() * 60 - 30)) + 'px'; f.style.top = (POS[who].y + (Math.random() * 30 - 15)) + 'px';
    $('#floaters').appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }
  async function banner(text, ms) {
    const el = $('#banner'); if (!el) return;
    el.textContent = text; el.className = 'on';
    await sleep(ms);
    el.className = '';
  }
  function anim(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }

  async function playEvents(ev) {
    const V = B.view;
    for (const e of ev) {
      if (!B) return;
      const tgt = e.to ? $(e.to === 'p' ? '#uP' : '#uE') : null;
      if (e.t === 'card') SFX.play('card');
      else if (e.t === 'hit') {
        const atk = $(e.to === 'e' ? '#uP' : '#uE');
        anim(atk, 'lunge', 260);
        await sleep(110);
        V[e.to].block -= e.blk; V[e.to].hp = Math.max(0, V[e.to].hp - e.n); // 넘치는 피해는 0에서 멈춘다
        if (e.n > 0) {
          const sl = h('div', 'slash' + (e.to === 'p' ? ' rev' : '')); sl.style.left = POS[e.to].x + 'px'; sl.style.top = POS[e.to].y + 'px';
          $('#floaters').appendChild(sl); setTimeout(() => sl.remove(), 260);
          anim(tgt, 'hurt', 300);
          floater(e.to, '-' + e.n, 'dmg' + (e.n >= 15 ? ' bigd' : ''));
          SFX.play(e.to === 'p' ? 'hurt' : (e.n >= 15 ? 'heavy' : Math.random() < 0.5 ? 'slash1' : 'slash2'));
          if (e.to === 'p' ? e.n >= 8 : e.n >= 15) { if (!lowFx) anim(scene, 'shake', 300); }
          renderUnits();
          await sleep(e.n >= 15 ? 150 : 80); // 히트스톱
        } else { floater(e.to, '막음', 'blk'); SFX.play('block'); renderUnits(); }
        await sleep(150);
      } else if (e.t === 'lose') {
        V[e.to].hp = Math.max(0, V[e.to].hp - e.n); floater(e.to, (e.why === 'bleed' ? '출혈 -' : '업 -') + e.n, 'dmg'); anim(tgt, 'hurt', 300); await sleep(300);
      } else if (e.t === 'block') { V[e.to].block += e.n; floater(e.to, '방어 +' + e.n, 'blk'); SFX.play('block', 1.3); await sleep(120); }
      else if (e.t === 'status') {
        V[e.to][e.k] += e.n;
        floater(e.to, { vuln: '취약', weak: '약화', bleed: '출혈', str: '힘' }[e.k] + ' +' + e.n, e.k === 'str' ? 'buff' : 'bad'); await sleep(160);
      } else if (e.t === 'heal') { V[e.to].hp += e.n; if (e.n) { floater(e.to, '+' + e.n, 'heal'); SFX.heal(); } await sleep(120); }
      else if (e.t === 'curse') { floater('p', "'업'이 쌓인다", 'bad'); await sleep(200); }
      else if (e.t === 'enemyTurn') { V.e.block = 0; renderHand(); await sleep(350); }
      else if (e.t === 'move') { anim($('#intent'), 'pop', 300); await sleep(280); }
      else if (e.t === 'playerTurn') { V.p.block = 0; await sleep(200); }
      else if (e.t === 'phase') { renderUnits(); if (!lowFx) anim(scene, 'shake', 300); SFX.play('heavy', 0.7); await banner(D.ENEMIES[B.b.enemyId].phaseText || '기세가 바뀐다!', 1100); }
      else if (e.t === 'over') { renderUnits(); anim($(e.r === 'win' ? '#uE' : '#uP'), 'fall', 5000); await sleep(500); }
      renderUnits();
    }
    syncView(); renderAll();
  }

  async function afterEvents() {
    const b = B.b;
    if (b.over) {
      B.busy = true; renderHand();
      if (b.over === 'win') { SFX.win(); await banner('승리', 1200); } else { SFX.lose(); await banner(D.ENEMIES[b.enemyId].spar ? '졌다…' : '쓰러졌다…', 1500); }
      const done = B.done, win = b.over === 'win';
      S.hero.hp = Math.max(0, b.p.hp);
      // 싸움 뒤 회복은 눈에 보이게 알린다.
      const mend = async (n, label) => {
        const got = Math.min(S.hero.maxHp, S.hero.hp + n) - S.hero.hp;
        if (got <= 0) return;
        S.hero.hp += got; B.view.p.hp = S.hero.hp; renderUnits(); refreshTop();
        floater('p', label + ' 체력 +' + got, 'heal'); SFX.play('page'); await sleep(900);
      };
      if (win && S.hero.trait === 'mend') await mend(6, '약손');
      if (win && S.aid === 'cook') await mend(D.COOK_HEAL, '동행');
      B = null; done(win);
      return;
    }
    B.busy = false; renderAll();
  }
  async function playCard(i, el) {
    if (!B || B.busy || !modal.hidden) return;
    hideTip();
    if (!E.canPlay(B.b, i)) { anim(el, 'nope', 300); return; }
    B.busy = true;
    el.classList.add('played');
    const ev = E.play(B.b, i);
    await sleep(90);
    renderHand();
    await playEvents(ev);
    await afterEvents();
  }
  async function endTurn() {
    if (!B || B.busy || !modal.hidden) return;
    hideTip();
    B.busy = true; renderHand();
    const ev = E.endTurn(B.b);
    $('#hand').innerHTML = '';
    await playEvents(ev);
    await afterEvents();
  }
  document.addEventListener('keydown', (ev) => {
    if (!B || B.busy || !modal.hidden) return;
    if (ev.key >= '1' && ev.key <= '9') { const c = $('#hand').children[+ev.key - 1]; if (c) playCard(+ev.key - 1, c); }
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); endTurn(); }
  });


  // ---------- 터치 설명 ----------
  // 설명이 떠 있는 수치에 노란 테두리를 둔다.
  function markChip() {
    document.querySelectorAll('.chips i').forEach((c) => c.classList.toggle('sel', !!B && B.tipKey === 's' + c.dataset.w + c.dataset.k));
    document.querySelectorAll('#intent span').forEach((c) => c.classList.toggle('sel', !!B && B.tipKey === 'i' + c.dataset.ik));
  }
  function showTip(key, html) {
    const el = $('#tip'); if (!el) return;
    B.tipKey = key; el.innerHTML = html; el.hidden = false; markChip();
  }
  function hideTip() {
    if (B) B.tipKey = null;
    const el = $('#tip'); if (el) el.hidden = true;
    markChip();
    if (B && B.sel >= 0) { B.sel = -1; document.querySelectorAll('#hand .card.lift').forEach((c) => c.classList.remove('lift')); }
  }
  function cardTip(id, b) {
    const c = D.CARDS[id], L = [];
    if (c.unplayable) L.push('쓸 수 없는 카드');
    if (c.endHurt) L.push('턴이 끝날 때 손에 있으면 체력 -' + c.endHurt);
    for (const f of c.fx) {
      if (f.dmg != null) { const n = E.describe(id, b).match(/피해 (\d+)/); const v = n ? n[1] : f.dmg; L.push('피해 ' + v + (f.times > 1 ? ' ×' + f.times : '') + ' : 적에게 ' + (f.times > 1 ? v + '씩 ' + f.times + '번 ' : v + ' ') + '피해');
        if (b && +v !== f.dmg) { const why = []; if (b.p.str) why.push('힘 +' + b.p.str); if (b.p.weak > 0) why.push('내 약화 25% 감소'); if (b.e.vuln > 0) why.push('적 취약 1.5배'); L.push('<span class="tnote">기본 ' + f.dmg + ' → ' + v + ' (' + why.join(', ') + ')</span>'); }
      }
      if (f.dmgRand) L.push('피해 ' + f.dmgRand[0] + '~' + f.dmgRand[1] + ' : 그날 기분에 따라 적에게 피해');
      if (f.block) L.push('방어 ' + f.block + ' : 상대의 공격 피해 ' + f.block + ' 감소');
      if (f.vuln) L.push('취약 ' + f.vuln + ' : ' + f.vuln + '턴 동안 적이 받는 피해 1.5배');
      if (f.weak) L.push('약화 ' + f.weak + ' : ' + f.weak + '턴 동안 적이 주는 피해 25% 감소');
      if (f.bleed) L.push('출혈 ' + f.bleed + ' : 적의 턴이 시작될 때 ' + f.bleed + ' 피해, 매번 1씩 줄어듦');
      if (f.str) L.push('힘 +' + f.str + ' : 공격할 때마다 피해 +' + f.str);
      if (f.energy) L.push('기 +' + f.energy + ' : 이번 턴 기를 ' + f.energy + ' 얻음');
      if (f.heal) L.push('회복 ' + f.heal + ' : 체력 ' + f.heal + ' 회복');
      if (f.draw) L.push('뽑기 ' + f.draw + ' : 카드 ' + f.draw + '장을 뽑음');
      if (f.addCard) L.push("'" + D.CARDS[f.addCard].name + "' 카드가 덱에 섞임");
    }
    if (c.exhaust) L.push('소멸 : 이번 싸움에서 한 번만 쓸 수 있음');
    return '<b>' + c.name + ' (기 ' + (c.unplayable ? '✕' : c.cost) + ')</b>' + L.map((t) => '<div>' + t + '</div>').join('');
  }
  function statusTip(who, k, n) {
    const mine = who === 'p';
    const T = {
      block: mine ? '방어 ' + n + ' : 상대의 공격 피해 ' + n + ' 감소 (내 다음 턴이 올 때까지)' : '방어 ' + n + ' : 내 공격 피해 ' + n + ' 감소 (적의 다음 턴이 올 때까지)',
      str: '힘 ' + n + ' : 공격할 때마다 피해 +' + n,
      weak: '약화 ' + n + ' : ' + (mine ? '내가' : '적이') + ' 주는 피해 25% 감소 (' + n + '턴)',
      vuln: '취약 ' + n + ' : ' + (mine ? '내가' : '적이') + ' 받는 피해 1.5배 (' + n + '턴)',
      bleed: '출혈 ' + n + ' : ' + (mine ? '내' : '적의') + ' 턴이 시작될 때 ' + n + ' 피해, 매번 1씩 줄어듦',
    };
    return T[k];
  }
  function intentTip(k) {
    const m = E.intent(B.b), pre = '<b>적의 다음 행동</b>';
    const T = {
      atk: () => { const d = E.intentDmg(B.b), t = m.times > 1 ? m.times : 1; return '공격 ' + d + (t > 1 ? ' ×' + t : '') + ' : 나에게 ' + (t > 1 ? d + '씩 ' + t + '번 ' : d + ' ') + '피해 (방어로 막을 수 있음)'; },
      block: () => '방어 ' + m.block + ' : 내 공격 피해 ' + m.block + ' 감소',
      str: () => '힘 +' + m.str + ' : 적이 강해져 공격마다 피해 +' + m.str,
      weak: () => '약화 ' + m.weak + ' : ' + m.weak + '턴 동안 내가 주는 피해 25% 감소',
      vuln: () => '취약 ' + m.vuln + ' : ' + m.vuln + '턴 동안 내가 받는 피해 1.5배',
      bleed: () => '출혈 ' + m.bleed + ' : 내 턴이 시작될 때 ' + m.bleed + ' 피해, 매번 1씩 줄어듦',
      wait: () => '망설인다 : 이번 턴에는 아무것도 하지 않음',
    };
    return pre + '<div>' + T[k]() + '</div>';
  }
  function selectCard(i) {
    if (!B) return;
    B.sel = i;
    [...$('#hand').children].forEach((c, j) => c.classList.toggle('lift', j === i));
    showTip('c' + i, cardTip(B.b.hand[i], B.b));
  }
  document.addEventListener('click', (ev) => {
    if (!B || !$('#tip')) return;
    const ico = ev.target.closest && ev.target.closest('#intent span');
    const chip = ev.target.closest && ev.target.closest('.chips i');
    if (ico) {
      const key = 'i' + ico.dataset.ik;
      if (B.tipKey === key) hideTip();
      else { hideTip(); showTip(key, intentTip(ico.dataset.ik)); }
    } else if (chip) {
      const key = 's' + chip.dataset.w + chip.dataset.k;
      if (B.tipKey === key) hideTip();
      else { hideTip(); showTip(key, statusTip(chip.dataset.w, chip.dataset.k, chip.dataset.n)); }
    } else if (!ev.target.closest('.card, #modal, #helpBtn')) hideTip();
  });

  // ---------- 계승 ----------
  function heirPick(list) {
    list = list || Object.keys(D.HEIRS).map((k) => Object.assign({ key: k }, D.HEIRS[k]));
    return new Promise((done) => {
      setScene('heir', 'home'); refreshTop();
      scene.appendChild(h('div', 'ctitle', '누구에게 검을 물려줄 것인가'));
      const row = h('div', 'crow');
      list.forEach((H) => {
        const k = H.key;
        const b = h('button', 'opt heir', '<img alt="" src="' + fig(H.look) + '"><b>' + H.name + '</b><em>' + H.role + '</em><span>' + H.desc + '</span><i>' + H.traitName + ' · ' + H.traitText + (FROM[H.from] ? '<small>' + FROM[H.from] + '</small>' : '') + '</i>');
        b.onclick = () => done(k);
        row.appendChild(b);
      });
      scene.appendChild(row);
    });
  }

  async function succession() {
    const old = S.hero;
    const sl = ST.succession.lines.slice();
    if (S.bossWin) sl.splice(2, 0, ST.succSeojin, ...pay('yeot', 'soyul', true), ...pay('retSoyul', 'soyul', bv('soyul3')), ...pay('retSeok', 'seok', bv('seok3'))); // 1대가 살아 돌아왔으면 그 자리에 있다
    await dialog(sl, 'home');
    const k = await heirPick();
    const HR = D.HEIRS[k];
    const elig = old.deck.filter((id) => !D.STARTER.includes(id) && !['grudge', 'karma', 'ally', 'debt', 'yeonbi'].includes(id));
    let inherit = elig;
    if (elig.length > 2) inherit = await cardPick(old.name + '의 검에서 물려줄 비전 2장을 고른다', elig, 2, false);
    const bonus = Math.floor((old.maxHp - D.HERO_HP) / 2);
    const nh = mkHero(HR.look, HR.name, HR.trait);
    nh.maxHp += bonus + (HR.trait === 'sturdy' ? 12 : 0); nh.hp = nh.maxHp;
    nh.deck.push(...inherit);
    const lines = [['n', HR.name + ' — 타고난 능력: ' + HR.traitName + ' · ' + HR.traitText + '.'], ['n', josa(HR.name, '이가') + ' 물려받은 것:']];
    if (inherit.length) lines.push(['n', '비전: ' + inherit.map((id) => "'" + D.CARDS[id].name + "'").join(', ')]);
    if (bonus) lines.push(['n', '어깨너머로 배운 내공: 최대 체력 +' + bonus]);
    if (S.bossWin) { nh.deck.push('yeonbi'); lines.push(['n', "가전검법: '연비' (" + E.describe('yeonbi') + ')']); }
    if (S.killed === true) { nh.deck.push('grudge', 'karma'); lines.push(['n', "원한: '원한의 일격'과 '업'. 그리고 어디선가 자라난 복수."]); }
    if (S.killed === false) { nh.deck.push('debt'); lines.push(['n', "인연: '빚진 목숨' (" + E.describe('debt') + '). 그리고 삿갓 쓴 누군가.']); }
    if ((S.kid || {})[k] >= 2) { nh.maxHp += D.KID_BONUS; nh.hp = nh.maxHp; lines.push(['n', '함께 보낸 계절: 최대 체력 +' + D.KID_BONUS]); }
    Object.keys(ST.succBond).forEach((q) => { if (q.indexOf(k) === 0 && (S.bev || {})[q]) lines.push(ST.succBond[q]); });
    if (S.bondGu >= 2) { nh.deck.push('ally'); lines.push(['gu', '나도 물려받게. 술값은 대를 이어 갚는 법이지.']); }
    S.lineage.push({ gen: 1, name: old.name, look: old.look, deeds: old.deeds });
    S.hero = nh; S.gen = 2;
    await dialog(lines, 'home');
  }

  // ---------- 2장: 혼인·계승·원정 ----------
  function regLooks() {
    if (!S || !S.looks) return;
    // 예전 저장의 후계자: 성별을 아는 인물은 그에 맞는 그림을 한 번 정해 저장한다
    const give = (key, g) => {
      const l = S.looks[key];
      if (!l || l.img || !g) return;
      const worn = Object.values(S.looks).map((x) => x.img);
      l.img = SP.POOL[g].find((p) => !worn.includes(p)) || SP.POOL[g][0];
    };
    if (S.hero) {
      give(S.hero.look, S.hero.g);
      const prev = (S.lineage || [])[(S.lineage || []).length - 1];
      if (prev) give(prev.look, { '어머니': 'f', '아버지': 'm' }[S.hero.pcall]);
    }
    Object.keys(S.looks).forEach((k) => { SP.LOOKS[k] = S.looks[k]; });
    setRival();
  }
  function setRival() { if (S && S.rival) { D.ENEMIES.rival.name = S.rival.name; D.ENEMIES.rival.look = S.rival.look; } }
  function aidName() { return S.aid === 'kin' ? S.rival.name : SP.LOOKS[S.aidLook].name; }
  // 선대의 기질(예전 저장에는 기록이 없어 이름으로 정한다)
  function ancTrait(a) {
    if (a.gen === 1) return 'first';
    const t = a.trait || (D.HEIRS[a.look] || {}).trait, keys = Object.keys(D.TRAITS);
    if (t) return t;
    let n = 0; for (let i = 0; i < a.name.length; i++) n = (n * 31 + a.name.charCodeAt(i)) % 997;
    return keys[n % keys.length];
  }
  function seo5() {
    const s = seoState();
    if (s === 'foe' && !S.hero.deeds.some((d) => d.indexOf('서랑을 벰') >= 0)) return [];
    if (s === 'torn' && S.ending2 === 'lose2') return [];
    return ST.seo5[s];
  }
  function arc1Group() { return S.ending === 'endLose' ? 'lose' : (S.ending === 'endKK' || S.ending === 'endSK') ? 'killed' : 'spared'; }
  function heroFell() { return S.fell != null ? S.fell : S.ending === 'endLose'; }
  function gender(hero) { return hero.g || (D.HEIRS[hero.look] || {}).g || 'm'; }
  function seoState() { return S.seoCut ? 'foe' : arc1Group() === 'spared' ? 'ally' : 'torn'; }

  function makeHeirs(old, spouse, ng) {
    S.looks = S.looks || {};
    const used = S.lineage.map((l) => l.name).concat([old.name]);
    const names = pickN(D.NAMES.filter((n) => !used.includes('연' + n)), 3);
    const all = Object.keys(D.TRAITS);
    const traits = spouse ? [old.trait || 'sturdy', spouse.trait] : pickN(all, 2);
    // 혼인했으면 첫째는 부모의 능력, 둘째는 배우자 집안의 능력을 받는다. 둘이 같으면 첫째가 양쪽에서 받는다.
    const from = spouse ? (traits[0] === traits[1] ? ['both', null, null] : ['parent', 'spouse', null]) : [null, null, null];
    if (traits[0] === traits[1]) traits[1] = pickN(all.filter((t) => t !== traits[0]), 1)[0];
    traits.push(pickN(all.filter((t) => !traits.includes(t)), 1)[0]);
    const roles = spouse ? ['첫째', '둘째', '제자'] : ['조카', '조카', '제자'];
    const robes = pickN(D.ROBES, 3), styles = pickN(['topknot', 'pony', 'buns', 'band', 'long'], 3), blurbs = pickN(D.BLURBS, 3);
    const tag = Math.floor(Math.random() * 1e6).toString(36);
    const genders = [0, 1, 2].map(() => (Math.random() < 0.5 ? 'f' : 'm'));
    const worn = Object.values(S.looks).map((l) => l.img);
    const art = [];
    genders.forEach((g) => {
      let pool = SP.POOL[g].filter((p) => !art.includes(p) && !worn.includes(p));
      if (!pool.length) pool = SP.POOL[g].filter((p) => !art.includes(p));
      art.push(pickN(pool, 1)[0]);
    });
    return names.map((nm, i) => {
      const name = (i === 2 ? pickN(D.SURNAMES, 1)[0] : '연') + nm, key = 'h' + ng + '_' + i + '_' + tag;
      const look = { name, robe: robes[i][0], robe2: robes[i][1], belt: '#e9dba6', hair: i === 1 ? '#3a2416' : '#20242e', style: styles[i], band: '#b33a3a', weapon: 'sword', ally: true, img: art[i] };
      S.looks[key] = look; SP.LOOKS[key] = look;
      const T = D.TRAITS[traits[i]];
      return { key, name, role: roles[i], desc: blurbs[i], trait: traits[i], from: from[i], traitName: T.name, traitText: T.text, look: key,
        g: genders[i], pcall: i === 2 ? '스승님' : !spouse ? '선대' : gender(old) === 'f' ? '어머니' : '아버지' };
    });
  }

  // 세월 → 혼인 → 후계자 → 비전. ng = 다음 대(3 또는 4)
  async function interlude(ng) {
    const old = S.hero, fell = heroFell();
    // 순서: 혼담 → 혼인 → 세월 → 아이들이 자람. (세월이 먼저 흐른 뒤에 혼담이 오면 어색하다)
    const years = ng === 3 ? ST[{ spared: 'seoSpared', killed: 'seoKilled', lose: 'seoLose' }[arc1Group()]].concat(ST.yearsG3, bv('gu3') === 2 ? pay(S.ending === 'endLose' ? 'guBottleLost' : 'guBottle', 'gu', true) : [], ST.seoName) : ng === 4 ? ST.yearsG4
      : ng === 5 ? ST.yearsG5.concat(ST.yearsG5End[S.ending2] || ST.yearsG5End.lose2, seo5()) : ST.yearsG6.concat(S.rec ? ST.yearsG6Rec : ST.yearsG6NoRec);
    let sp = null;
    if (!fell) {
      await dialog(ST[{ 3: 'marry', 4: 'marry4', 5: 'marry5', 6: 'marry6' }[ng]], 'home');
      const wed = S.spouses || (S.spouseKey ? [S.spouseKey] : []);
      let pool = Object.keys(D.SPOUSES).filter((k) => !wed.includes(k) && D.SPOUSES[k].g !== gender(old));
      if (!pool.length) pool = Object.keys(D.SPOUSES).filter((k) => D.SPOUSES[k].g !== gender(old));
      const keys = pickN(pool, Math.min(3, pool.length));
      const c = await choice('누구와 혼인할 것인가', keys.map((k) => {
        const p = D.SPOUSES[k], T = D.TRAITS[p.trait];
        const same = p.trait === (old.trait || 'sturdy');
        return { label: p.name, sub: p.house + '<br>혼인으로 아이에게 가는 능력:<br>' + T.name + ' · ' + T.text + '<br>' + (same ? '(나와 같은 능력 · 첫째가 받는다)' : '(둘째가 받는다)'), img: p.look };
      }), 'home');
      S.spouseKey = keys[c]; S.spouses = wed.concat([keys[c]]); sp = D.SPOUSES[keys[c]];
      old.deeds.push(sp.house + ' ' + josa(sp.name, '과와') + ' 혼인함');
      await dialog([['n', ST.spouse[keys[c]]]].concat(years, ST.grown), 'home');
    } else await dialog([ST.noMarry[0]].concat(years, [ST.noMarry[1]]), 'home');
    const cands = makeHeirs(old, sp, ng);
    const key = await heirPick(cands);
    const pick = cands.find((x) => x.key === key);
    // 검을 받지 못한 아이들. 족보에는 없지만 이름은 남겨 둔다.
    const others = cands.filter((x) => x.key !== key);
    S.side = (S.side || []).concat(others.map((o) => o.name));
    if (ng === 5) { const r = cands[[1, 2, 1][cands.indexOf(pick)]]; S.rival = { name: r.name, look: r.look, g: r.g }; S.rec = null; setRival(); }
    const elig = old.deck.filter((id) => !D.STARTER.includes(id) && id !== 'karma' && D.CARDS[id].kind !== '가전');
    let inh = elig;
    if (elig.length > 3) inh = await cardPick(old.name + '의 검에서 물려줄 비전 3장을 고른다', elig, 3, false);
    const bonus = Math.floor((old.maxHp - D.HERO_HP) / 2);
    const nh = mkHero(pick.look, pick.name, pick.trait);
    nh.g = pick.g; nh.pcall = pick.pcall; nh.from = pick.from || null;
    nh.maxHp += bonus + (pick.trait === 'sturdy' ? 12 : 0); nh.hp = nh.maxHp;
    const fam = old.deck.filter((id) => D.CARDS[id].kind === '가전');
    nh.deck.push(...inh, ...fam);
    const sum = [['n', pick.name + ' — 타고난 능력: ' + pick.traitName + ' · ' + pick.traitText + (FROM[pick.from] ? ' (' + FROM[pick.from] + ')' : '') + '.'], ['n', josa(pick.name, '이가') + ' 물려받은 것:']];
    if (inh.length) sum.push(['n', '비전: ' + inh.map((id) => "'" + D.CARDS[id].name + "'").join(', ')]);
    if (fam.length) sum.push(['n', '가전검법: ' + fam.map((id) => "'" + D.CARDS[id].name.replace('가전검법 · ', '') + "'").join(', ')]);
    if (bonus) sum.push(['n', '어깨너머로 배운 내공: 최대 체력 +' + bonus]);
    if (old.deck.includes('karma')) { nh.deck.push('karma'); sum.push(['n', "그리고 '업'. 업은 고르지 않아도 따라온다."]); }
    S.lineage.push({ gen: S.gen, name: old.name, look: old.look, deeds: old.deeds, trait: old.trait });
    S.hero = nh; S.gen = ng; S.fell = false;
    await dialog(sum, 'home');
  }

  const NODE = { fight: ['싸움', '이기면 초식 하나를 익힌다.'], elite: ['강적', '강하다. 이기면 귀한 초식을 얻고 최대 체력 +5'],
    rest: ['쉼', '체력을 35% 회복한다.'], event: ['사건', '무슨 일이 있을지 모른다.'] };
  function makeFork(st, P) {
    const X = S.exp, out = [];
    S.evSeen = S.evSeen || [];
    st.fork.forEach((t) => {
      if (t === 'fight') {
        let pool = P.pool.filter((id) => !X.seen.includes(id) && !out.some((o) => o.id === id));
        if (!pool.length) pool = P.pool;
        out.push({ t, id: pickN(pool, 1)[0] });
      } else if (t === 'elite') out.push({ t, id: P.elite });
      else if (t === 'event') {
        let pool = Object.keys(D.EVENTS).filter((id) => !S.evSeen.includes(id));
        if (!pool.length) pool = Object.keys(D.EVENTS);
        out.push({ t, id: pickN(pool, 1)[0] });
      } else out.push({ t });
    });
    return out;
  }
  function rares() { return S.gen >= 5 ? D.RARE_POOL3 : D.RARE_POOL; }
  async function afterFight(elite, bg) {
    const H = S.hero;
    const heal = Math.min(H.maxHp - H.hp, Math.round(H.maxHp * (S.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL)));
    H.hp += heal; SFX.heal();
    const got = await cardPick('숨을 돌려 체력 +' + heal + ' · 싸움에서 배운 초식 하나를 익힌다', pickN(S.gen >= 5 ? D.REWARD_POOL3 : D.REWARD_POOL2, 3), 1, true, bg);
    if (got.length) H.deck.push(got[0]);
    if (elite) {
      H.maxHp += D.ELITE_HP; H.hp += D.ELITE_HP;
      const r = await cardPick('강적에게서 얻은 귀한 초식 · 최대 체력 +' + D.ELITE_HP, pickN(rares(), 3), 1, true, bg);
      if (r.length) H.deck.push(r[0]);
    }
  }
  async function runEvent(id, bg) {
    const EV = ST.events[id], H = S.hero;
    S.evSeen.push(id);
    await dialog(EV.lines, bg);
    const c = await choice('어찌할 것인가', EV.opts.map((o) => ({ label: o[0], sub: o[1] })), bg);
    const o = D.EVENTS[id].opts[c];
    await dialog(EV.res[c], bg);
    if (o.hp) H.hp = Math.max(1, H.hp + o.hp);
    if (o.maxHp) { H.maxHp += o.maxHp; H.hp += o.maxHp; }
    if (o.heal) { H.hp = Math.min(H.maxHp, H.hp + o.heal); SFX.heal(); }
    if (o.card) H.deck.push(o.card);
    if (o.remove) { const i = H.deck.indexOf(o.remove); if (i >= 0) H.deck.splice(i, 1); }
    if (o.rare) { const got = await cardPick('귀한 초식 하나를 익힌다', pickN(rares(), 3), 1, false, bg); H.deck.push(got[0]); }
    if (id === 'rooster' && bondN('hen') >= 2) { await dialog(pay('henRoad', 'hen', true), bg, 'art:hen_mad'); H.hp = Math.min(H.maxHp, H.hp + 6); SFX.heal(); }
  }
  // 정해진 장면. 쓰러지면 false
  const BEAT = {
    async g3cross() {
      await dialog(ST.g3Cross.lines, 'field');
      const c = await choice('서랑을 어찌할 것인가', [
        { label: '내친다', sub: "연가의 검보를 넘긴 자다. 오늘부로 남이다.<br>지금 '끊어 낸 정'을 얻는다." },
        { label: '믿는다', sub: '"다녀와라. 대문은 열어 두마."<br>지금 얻는 것은 없다.' },
      ], 'field');
      S.seoCut = c === 0;
      if (S.seoCut) { S.hero.deck.push('sever'); S.hero.deeds.push('서랑을 내침'); await dialog(ST.g3Cut, 'field'); }
      else { S.hero.deeds.push('서랑을 믿고 보냄'); await dialog(ST.g3Trust, 'field'); }
      return true;
    },
    async g4seo() {
      const seo = seoState();
      if (seo === 'ally') { { const sl = (S.seoCut === false ? ST.g4SeoAlly.lines : ST.g4SeoAllyUnmet).slice(); sl.splice(sl.length - 1, 0, ...pay('seoNailAlly', 'seorang', bv('seorang2'))); await dialog(sl, 'peak'); } S.hero.deck.push('backsword'); S.hero.deeds.push('돌아온 서랑에게서 검보를 돌려받음'); return true; }
      await dialog(ST[seo === 'torn' ? 'g4SeoTorn' : 'g4SeoFoe'].lines, 'peak');
      if (!(await battle(seo === 'torn' ? 'seorangTorn' : 'seorang'))) { S.hero.deeds.push('서랑에게 쓰러짐'); return false; }
      if (seo === 'torn') { S.hero.deck.push('backsword'); S.hero.deeds.push('망설이는 서랑을 꺾고 검보를 돌려받음'); { const sl = ST.g4SeoTornWin.lines.slice(); sl.splice(sl.length - 1, 0, ...pay('seoNailTorn', 'seorang', bv('seorang2'))); await dialog(sl, 'peak'); } }
      else { S.hero.deeds.push('호법이 된 서랑을 벰'); await dialog(ST.g4SeoFoeWin.lines.concat(pay('seoNailFoe', 'seorang', bv('seorang2'))), 'peak'); }
      const H = S.hero; H.hp = Math.min(H.maxHp, H.hp + Math.round(H.maxHp * (S.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL)));
      return true;
    },
    async g5kin() {
      await dialog(ST.g5Kin.concat(S.hero.pcall === '스승님' ? ST.g5KinBlood : [], ST.g5KinAsk), 'ash');
      const c = await choice(fmt('{R}의 이름을'), [
        { label: '적는다', sub: '법도를 깬다. 곁가지도 연가다.<br>지금 얻는 것은 없다.' },
        { label: '적지 않는다', sub: "족보는 검을 이은 사람의 것이다. 선대가 지켜 온 법도다.<br>지금 '가문의 법도'를 얻는다." },
      ], 'ash');
      S.rec = c === 0;
      if (S.rec) { S.hero.deeds.push(fmt('{R}의 이름을 족보에 적음')); { const rl = ST.g5Rec.slice(); rl.splice(3, 0, ...pay('rivalRead', 'rival', bv('rival2'))); await dialog(rl, 'ash'); } }
      else { S.hero.deck.push('houselaw'); S.hero.deeds.push(fmt('법도를 지켜 {R}의 이름을 적지 않음')); await dialog(ST.g5NoRec, 'ash'); }
      return true;
    },
    async g6kin() {
      if (S.rec) {
        await dialog([ST.g6KinRec[0]].concat(S.aid === 'kin' ? [] : ST.g6KinCame, ST.g6KinRec.slice(1)), 'vault');
        S.hero.deck.push('kinblade'); S.hero.deeds.push(fmt('{R}에게서 족보에 없는 검을 배움'));
        return true;
      }
      await dialog(ST.g6KinFoe, 'vault');
      if (!(await battle('rival'))) { S.hero.deeds.push(fmt('탈을 쓴 {R}에게 쓰러짐')); return false; }
      S.hero.deeds.push(fmt('탈을 쓴 {R:을를} 꺾고 검을 거둠'));
      await dialog(ST.g6KinFoeWin, 'vault');
      const H = S.hero; H.hp = Math.min(H.maxHp, H.hp + Math.round(H.maxHp * (S.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL)));
      return true;
    },
  };
  // 동행 고르기(3장)
  async function company(gen) {
    const third = gen === 6 && S.rec ? { aid: 'kin', look: S.rival.look } : seoState() !== 'foe' ? { aid: 'wolf', look: 'seoha' } : { aid: 'pill', look: 'mantong' };
    const list = D.COMPANY[gen].concat([third]), six = gen === 6 ? '6' : '';
    const nm = (o) => (o.aid === 'kin' ? S.rival.name : SP.LOOKS[o.look].name);
    await dialog(ST['g' + gen + 'Eve1'].concat(ST.join[third.aid + six] || ST.join[third.aid], ST.joinEnd), 'home');
    const c = await choice('누구와 함께 갈 것인가', list.map((o) => ({ label: nm(o), sub: D.AIDS[o.aid].text, img: o.look })), 'home');
    S.aid = list[c].aid; S.aidLook = list[c].look;
    S.hero.deeds.push(josa(nm(list[c]), '과와') + ' 함께 길을 나섬');
    await dialog((ST.go[S.aid + six] || ST.go[S.aid]).concat(gen === 5 ? ST.stay5 : []), 'home');
  }
  async function expStep() {
    const X = S.exp, P = D.PLANS[S.gen], st = P.stages[X.i], fall = 'g' + S.gen + 'fall';
    if (st.story) { if (!(await BEAT[st.story]())) return fall; X.i++; return 'exp'; }
    if (st.boss) {
      const intro = st.boss === 'mumyeong' ? ST.mumyeong.lines.concat(ST.xLine[xKey()], ST.mumyeongB, pay('xMark', xKey(), bv(xKey() + '2')), S.rec ? ST.mumyeongRec : [], ST.mumyeongC) : ST[st.boss].lines;
      await dialog(intro, D.ENEMIES[st.boss].bg);
      if (await battle(st.boss)) return 'g' + S.gen + 'win';
      S.hero.deeds.push(D.ENEMIES[st.boss].name + '에게 쓰러짐'); return fall;
    }
    if (!X.opts) { X.opts = makeFork(st, P); save(); }
    const c = await choice('원정 ' + (X.i + 1) + '/' + (P.stages.length - 1) + ' · 어느 길로 갈 것인가', X.opts.map((n) => ({
      label: NODE[n.t][0] + (n.t === 'fight' || n.t === 'elite' ? ' · ' + D.ENEMIES[n.id].name : ''), sub: NODE[n.t][1] })), P.bg);
    const n = X.opts[c];
    if (n.t === 'fight' || n.t === 'elite') {
      const EN = D.ENEMIES[n.id];
      await dialog([[EN.look, EN.say]], EN.bg);
      if (!(await battle(n.id))) { S.hero.deeds.push(EN.name + '에게 쓰러짐'); X.opts = null; return fall; }
      X.seen.push(n.id);
      if (n.t === 'elite') S.hero.deeds.push(josa(EN.name, '을를') + ' 꺾음');
      await afterFight(n.t === 'elite', EN.bg);
    } else if (n.t === 'rest') {
      const H = S.hero, heal = Math.min(H.maxHp - H.hp, Math.round(H.maxHp * D.CAMP_HEAL));
      H.hp += heal; SFX.heal();
      await dialog(pickN(ST.rest, 1)[0].concat([['n', '체력 +' + heal]]), P.bg);
    } else await runEvent(n.id, P.bg);
    X.opts = null; X.i++;
    return 'exp';
  }

  // 대련: 이기든 지든 체력은 싸움 전으로 돌아온다.
  async function spar(enemyId, prize, deed) {
    const hp = S.hero.hp;
    const win = await battle(enemyId);
    S.hero.hp = hp;
    if (win) { S.hero.deck.push(prize); S.hero.deeds.push(deed); }
    return win;
  }

  async function guSpar() {
    const win = await spar('guSpar', 'focus', '구 노인과의 대련에서 이김');
    await dialog(win ? ST.sparWin.lines : ST.sparLose.lines, 'home');
  }

  // ---------- 흐름 ----------
  const lose1 = (who) => { S.hero.deeds.push(who + '에게 쓰러져 돌아오지 못함'); return 'fallen'; };
  const FLOW = {
    async prologue() { await cine(ST.prologue); return 'intro'; },
    async intro() { await dialog(ST.intro.lines, 'home', 'table'); return 't0'; },
    async t0() { await seasonRun(D.SEASONS[0]); return 'e0'; },
    async e0() { await dialog(ST.eve0.lines, 'home'); return 't1'; },
    async t1() { await seasonRun(D.SEASONS[1]); return 'e1'; },
    async e1() { await dialog(ST.eve1.lines, 'home'); return 't2'; },
    async t2() { await seasonRun(D.SEASONS[2]); return 'e2'; },
    async e2() {
      if (S.guSparDone) { await dialog(ST.eve2.lines.slice(0, -1).concat([ST.eve2After]), 'home'); return 'depart'; }
      await dialog(ST.eve2.lines, 'home');
      await guSpar();
      return 'depart';
    },
    async depart() {
      await dialog(ST.depart.lines.concat(Object.keys(ST.departBond).filter((q) => (S.bev || {})[q]).map((q) => ST.departBond[q])), 'home');
      if (S.bondGu >= 2) { S.hero.deck.push('ally'); await dialog(ST.departAlly, 'home'); }
      return 'bandit';
    },
    async bandit() { await dialog(ST.bandit.lines, 'road'); return (await battle('bandit')) ? 'banditR' : lose1('산적 장삼'); },
    async banditR() { S.hero.deeds.push('산적 장삼을 꺾고 떡 하나를 나눠 줌'); await dialog(ST.banditWin.lines, 'road'); await rewardAndRest(); return 'inn'; },
    async inn() {
      await dialog(ST.inn.lines, 'road');
      const c = await choice('주모의 부탁', [
        { label: '부엌으로 들어간다', sub: "'국자 휘두르기'를 익힌다." },
        { label: '국밥부터 먹는다', sub: '체력을 14 회복한다.' },
      ], 'road');
      if (c === 0) { S.hero.deck.push('ladle'); S.hero.deeds.push('주막 부엌에서 멧돼지를 국자로 몰아냄'); await dialog(ST.innHelp, 'road'); }
      else { S.hero.hp = Math.min(S.hero.maxHp, S.hero.hp + 14); await dialog(ST.innRest, 'road'); }
      return 'duel';
    },
    async duel() {
      await dialog(ST.yeom.lines, 'road');
      const win = await spar('yeom', 'guest', '나그네 검객 염호와의 비무에서 이김');
      await dialog(win ? ST.yeomWin.lines : ST.yeomLose.lines, 'road');
      return 'doyun';
    },
    async doyun() {
      await dialog(ST.doyun.lines, 'gate');
      if (!(await battle('doyun'))) return lose1('문지기 도윤');
      return 'cross';
    },
    async cross() {
      await dialog(ST.cross.lines, 'gate');
      const c = await choice('도윤을 어찌할 것인가', [
        { label: '벤다', sub: "흑랑문의 이름으로 진 빚은 흑랑문의 피로 받는다.<br>지금 '원한의 일격'을 얻는다." },
        { label: '살려 보낸다', sub: '불을 놓은 것은 이 아이가 아니다.<br>지금 얻는 것은 없다.' },
      ], 'gate');
      S.killed = c === 0;
      if (S.killed) { S.hero.deck.push('grudge'); S.hero.deeds.push('문지기 도윤을 벰'); await dialog(ST.crossKill, 'gate'); }
      else { S.hero.deeds.push('문지기 도윤을 살려 보냄'); await dialog(ST.crossSpare, 'gate'); }
      if (!S.doyunPaid) await rewardAndRest(); // v1.011 저장은 싸움 직후에 이미 받았다
      return 'night';
    },
    async night() { await dialog(ST.night.lines, 'road'); return 'gwak'; },
    async gwak() {
      await dialog(ST.gwak.lines, 'hall');
      if (await battle('gwak')) { S.bossWin = true; S.hero.deeds.push("부문주 곽창을 꺾고 왼팔을 못 쓰게 됨. '연비'를 남김"); return 'gwakWin'; }
      return lose1('부문주 곽창');
    },
    async gwakWin() { await dialog(ST.gwakWin.lines, 'hall'); return 'succ'; },
    async fallen() { await dialog(ST.fallen.lines.concat(pay('fallSoyul', 'soyul', bv('soyul3')), pay('fallSeok', 'seok', bv('seok3')), pay('fallHaram', 'haram', bv('haram3'))), 'home'); return 'succ'; },
    async succ() { await succession(); return 'g2t'; },
    async g2t() { await seasonRun(D.SEASON_G2); return 'g2e'; },
    async g2e() { await dialog(ST.g2Eve.lines, 'home'); return 'g2a'; },
    async g2a() {
      const k = S.killed === true ? 'g2Kill' : S.killed === false ? 'g2Spare' : 'g2None';
      const gl = ST[k].lines.slice();
      if (k === 'g2Spare' && S.bossWin) gl.splice(gl.length - 1, 0, ST.g2SpareAlive);   // 1대가 살아 있으면 까닭을 한 줄 더한다
      await dialog(gl, 'road');
      const en = S.killed === true ? 'dojin' : 'chasers';
      if (await battle(en)) return 'g2aR';
      S.hero.deeds.push(D.ENEMIES[en].name + '에게 쓰러짐'); return 'endLose';
    },
    async g2aR() {
      const k = S.killed === true ? 'g2FirstWinKill' : S.killed === false ? 'g2FirstWinSpare' : 'g2FirstWinNone';
      S.hero.deeds.push(S.killed === true ? '복수귀 도진을 꺾음' : S.killed === false ? '도윤과 함께 추격대를 물리침' : '추격대를 물리침');
      await dialog(k === 'g2FirstWinSpare' && S.bossWin ? ST[k].lines.slice(0, -1).concat([ST.g2FirstWinSpareAlive]) : ST[k].lines, 'road'); await rewardAndRest(); return 'hobeop';
    },
    async hobeop() {
      await dialog(S.killed != null ? ST.hobeopOpened : ST.hobeop.lines, 'gate');
      if (await battle('hobeop')) return 'hobeopR';
      S.hero.deeds.push('호법 철담에게 쓰러짐'); return 'endLose';
    },
    async hobeopR() { S.hero.deeds.push(S.killed != null ? '열다섯 해 만에 붉은 문을 다시 엶' : '서른 해 닫혀 있던 붉은 문을 엶'); await rewardAndRest(); return 'final'; },
    async final() {
      await dialog(ST.final.lines, 'hall');
      if (await battle('heukrang')) return 'finalWin';
      S.hero.deeds.push('문주 흑랑에게 쓰러짐'); return 'endLose';
    },
    async finalWin() {
      await dialog(ST.finalWin.lines, 'hall');
      const c = await choice('흑랑을 어찌할 것인가', [
        { label: '벤다', sub: '여기서 끝낸다.' },
        { label: '검을 거둔다', sub: '이 불을 다음 대에 넘기지 않는다.' },
      ], 'hall');
      const kill = c === 0;
      S.hero.deeds.push(kill ? '문주 흑랑을 벰' : '문주 흑랑 앞에서 검을 거둠');
      const key = kill ? (S.killed === false ? 'endSK' : 'endKK') : (S.killed === true ? 'endKS' : S.killed === false ? 'endSS' : 'endNS');
      S.ending = key;
      if (key === 'endKS') S.hero.deck = S.hero.deck.filter((id) => id !== 'karma');
      await dialog(ST[key], 'hall');
      return 'lineage';
    },
    async endLose() { S.ending = 'endLose'; await dialog(ST.endLose, 'home'); return 'lineage'; },
    async lineage() { await lineage(); return null; },

    // ----- 2장 -----
    async g3i() { await interlude(3); await dialog(ST.g3Intro.lines, 'home'); return 'g3t0'; },
    async g3t0() { await seasonRun(D.SEASONS_G3[0]); await dialog(ST.g3Eve0.lines, 'home'); return 'g3t1'; },
    async g3t1() { await seasonRun(D.SEASONS_G3[1]); await dialog(ST.g3Eve1.lines, 'home'); await sendoffRun(); S.exp = { i: 0, seen: [], opts: null }; return 'exp'; },
    async exp() { return expStep(); },
    async g3win() {
      S.hero.deeds.push("지부장 설연을 꺾고 걷혀 간 검패를 돌려보냄. '쌍연비'를 남김"); S.hero.deck.push('yeonbi2');
      await dialog(ST.g3Win.lines, 'peak'); return 'g4i';
    },
    async g3fall() { S.fell = true; await dialog(ST.g3Fall.lines, 'home'); return 'g4i'; },
    async g4i() { await interlude(4); await dialog(ST.g4Intro.lines, 'home'); return 'g4t0'; },
    async g4t0() { await seasonRun(D.SEASONS_G4[0]); await dialog(ST.g4Eve0.lines, 'home'); return 'g4t1'; },
    async g4t1() { await seasonRun(D.SEASONS_G4[1]); await sendoffRun(); await dialog(ST.g4Eve1.lines, 'home'); S.exp = { i: 0, seen: [], opts: null }; return 'exp'; },
    async g4win() {
      await dialog(ST.g4Win.lines, 'peak');
      const c = await choice('맹주의 자리', [
        { label: '앉는다', sub: '연가가 강호의 검을 쥔다.' },
        { label: '흩는다', sub: '검패를 주인에게 돌려보낸다.<br>뒷일은 저마다의 몫이다.' },
      ], 'peak');
      const sit = c === 0, seo = seoState();
      S.ending2 = sit ? 'sit' : 'scatter';
      S.hero.deeds.push(sit ? '맹주 백무극을 꺾고 그 자리에 앉음' : '맹주 백무극을 꺾고 검패를 주인들에게 돌려보냄');
      const tail = ST[{ ally: 'endSeoAlly', torn: 'endSeoTorn', foe: 'endSeoFoe' }[seo]].concat(seo === 'ally' ? pay('seoFish', 'seorang', bv('seorang3')) : []);
      await dialog((sit ? ST.endSit : ST.endScatter).concat(tail, sit ? ST.endSitTail : ST.endScatterTail), sit ? 'peak' : 'home');
      return 'lineage';
    },
    async g4fall() { S.fell = true; S.ending2 = 'lose2'; await dialog(ST.g4Fall, 'home'); return 'lineage'; },

    // ----- 3장 -----
    async g5i() { await interlude(5); await dialog(ST.g5IntroA.concat(ST.creed[S.ending2] || ST.creed.lose2, ST.g5IntroB), 'home'); return 'g5t0'; },
    async g5t0() { await seasonRun(D.SEASONS_G5[0]); await dialog(ST.g5Eve0.lines, 'home'); return 'g5t1'; },
    async g5t1() { await seasonRun(D.SEASONS_G5[1]); await sendoffRun(); return 'g5c'; },
    async g5c() { await company(5); S.exp = { i: 0, seen: [], opts: null }; return 'exp'; },
    async g5win() {
      S.hero.deeds.push("향주 이호의 화로를 엎고 타다 만 문패를 돌려줌. '삼연비'를 남김"); S.hero.deck.push('yeonbi3'); S.aid = null;
      await dialog(ST.g5Win.lines, 'ash'); return 'g6i';
    },
    async g5fall() { S.fell = true; S.aid = null; await dialog(ST.g5Fall.lines, 'home'); return 'g6i'; },
    async g6i() { await interlude(6); await dialog(ST.g6Intro.lines, 'home'); return 'g6t0'; },
    async g6t0() {
      const did = await seasonRun(D.SEASONS_G6[0]);
      // 방금 장부를 읽었으면 다시 펴지 않고 이어서 간다.
      const led = (did.includes('ledger') ? [ST.g6Eve0Open].concat(ST.g6Eve0.lines.slice(1)) : ST.g6Eve0.lines).slice();
      const old = Object.keys(ST.ledOld).filter((q) => (q === 'mae2' ? bv(q) === 1 : bv(q)));
      old.forEach((q) => { if (!S.paid) S.paid = {}; S.paid['led_' + q] = q.replace(/\d/, ''); });
      led.splice(led.length - 1, 0, ...pay('ledHead', null, true), ...(old.length ? [['n', old.map((q) => ST.ledOld[q]).join(' ')]] : []), ...pay('ledGone', null, true), ...pay(S.bossWin ? 'ledBack' : 'ledNever', null, true));
      await dialog(led, 'home');
      return 'g6t1';
    },
    async g6t1() { await seasonRun(D.SEASONS_G6[1]); await sendoffRun(); return 'g6c'; },
    async g6c() { await company(6); S.exp = { i: 0, seen: [], opts: null }; return 'exp'; },
    async g6win() {
      await dialog(ST.g6Win.lines, 'vault');
      const c = await choice('족보를 어찌할 것인가', [
        { label: '그대로 지킨다', sub: '족보는 검을 이은 사람의 기록이다.<br>한 글자도 고치지 않고 돌려놓는다.' },
        { label: '다시 쓴다', sub: '곁에 있던 이름을 전부 적는다.<br>검을 못 받은 아이도, 부엌도, 식객도.' },
        { label: '태운다', sub: '무명의 말이 옳을지도 모른다.<br>이름 없이 검만 남긴다.' },
      ], 'vault');
      S.ending3 = ['keep', 'rewrite', 'burn'][c]; S.aid = null;
      S.hero.deeds.push('회주 무명을 꺾고 ' + ['족보를 그대로 지킴', '족보를 다시 씀', '연가의 족보를 태움'][c]);
      await dialog(ST[['endKeep', 'endRewrite', 'endBurn'][c]], 'vault');
      await dialog(pay('xVisit', xKey(), bv(xKey() + '2')).concat(pay('xShare', 'gu', bv('gu3') === 1), pay('dalBack', 'dalrae', bv('dalrae2')), pay('baekBack', 'jangbaek', bv('jangbaek2')), ST.end3Tail), 'home');
      if (trueEnd()) {
        S.trueEnd = true; S.hero.deeds.push('백 년 만에 돌아온 사람과 저녁상에 앉음');
        await cine(castShots(ST.epilogue));
      }
      return 'lineage';
    },
    async g6fall() { S.fell = true; S.aid = null; S.ending3 = 'lose3'; await dialog(ST.g6Fall.concat(pay('dalWait', 'dalrae', bv('dalrae2'))), 'home'); return 'lineage'; },
  };
  // 진결말의 조건. 여섯 대의 선택·싸움·인연이 모두 '내보낸 사람이 돌아올 수 있는 집'을 가리킬 때만 열린다.
  function trueEnd() {
    const deeds = (g) => ((S.lineage[g - 1] || {}).deeds || []);
    const choices = arc1Group() === 'spared' && seoState() === 'ally' && S.ending2 === 'scatter' && S.rec === true && S.ending3 === 'rewrite';
    const fights = !!S.bossWin && deeds(5).some((d) => d.indexOf('화로를 엎') >= 0);
    const others = ['gu3', 'rival2', 'mae3', 'seorang2', 'jangsun2', 'dalrae2', 'jangbaek2', 'hen3'].filter((q) => bv(q)).length;
    const bonds = !!bv(xKey() + '2') && others >= 3;
    return choices && fights && bonds;
  }
  const END3_NAME = { keep: '한 대에 한 줄', rewrite: '곁에 있던 이름들', burn: '이름 없는 검', lose3: '찬장 속의 장부' };
  const END2_NAME = { sit: '검 위의 자리', scatter: '대문 안의 검', lose2: '검은 또 돌아왔다' };
  const END_NAME = { endKK: '원한은 대를 잇는다', endKS: '내려놓은 업', endSK: '끝내 내리친 검', endSS: '두 번 거둔 검', endNS: '거둔 검', endLose: '검은 돌아왔다' };

  async function run() {
    while (S && S.at) {
      const mine = S;
      const next = await FLOW[S.at]();
      if (S !== mine) return;
      S.at = next;
      if (next) save();
    }
  }

  function lineage() {
    return new Promise(() => {
      setScene('lineage', 'home'); topbar.hidden = true;
      const all = S.lineage.concat([{ gen: S.gen, name: S.hero.name, look: S.hero.look, deeds: S.hero.deeds }]);
      const sc = h('div', 'scroll');
      const burn = S.ending3 === 'burn';
      sc.appendChild(h('h1', '', burn ? '이름 없는 검' : '연가 족보'));
      all.forEach((g) => {
        const row = h('div', 'lrow');
        row.innerHTML = '<img alt="" src="' + fig(g.look, true) + '"><div><b>' + g.gen + '대 ' + (burn ? '―' : g.name) + '</b><ul>' + (g.deeds.length ? g.deeds : ['조용히 검을 닦음']).map((d) => '<li>' + d + '</li>').join('') + '</ul></div>';
        sc.appendChild(row);
      });
      sc.appendChild(h('div', 'lend', '1장 결말 · ' + END_NAME[S.ending]));
      if (S.ending2) sc.appendChild(h('div', 'lend', '2장 결말 · ' + END2_NAME[S.ending2]));
      if (S.ending3) sc.appendChild(h('div', 'lend', '3장 결말 · ' + END3_NAME[S.ending3]));
      if (S.trueEnd) sc.appendChild(h('div', 'lend ltrue', '진결말 · 백 년 만의 저녁상'));
      if (S.ending3 === 'rewrite') {
        const kids = Object.keys(D.HEIRS).filter((k) => k !== (S.lineage[1] || {}).look).map((k) => D.HEIRS[k].name).concat(S.side || []);
        const wed = (S.spouses || []).map((k) => D.SPOUSES[k].name);
        sc.appendChild(h('div', 'lside', '<b>곁에 있던 이름들</b>' +
          '<p>검을 받지 않은 아이들 · ' + kids.join(', ') + '</p>' +
          (wed.length ? '<p>혼인으로 온 사람들 · ' + wed.join(', ') + '</p>' : '') +
          '<p>식객과 벗 · 구 노인, 매향, 서랑</p><p>부엌 · 장삼, 장칠, 장순, 장구, 장백</p><p>그리고 대대로 달아났다가 돌아온 닭들</p>'));
      }
      if (bv('hen3')) {
        const ways = Object.values(S.henWay || {}), open = ways.filter((c) => c === 1).length;
        sc.appendChild(h('div', 'lside', '<b>닭 족보</b><p>대장군 · 몇 대째인지 모름 · 당주 ' + ways.length + '명과 정을 붙임</p><p>' +
          (open * 2 >= ways.length ? '열어 둔 문으로 나갔다가, 열어 둔 문으로 돌아옴' : '쫓으면 달아나고, 지치면 제 발로 돌아옴') + '</p>'));
      }
      const nextAt = S.gen === 2 ? 'g3i' : S.gen === 4 ? 'g5i' : null, more = !!nextAt;
      sc.appendChild(h('div', 'lnote', more ? '연가의 이야기는 아직 끝나지 않았다.' : '7대의 이야기는 아직 쓰이지 않았다. (지금은 여기까지)<br>다른 수련, 다른 갈림길, 다른 후계자를 고르면 다른 족보가 남는다.'));
      const b = h('button', 'btn' + (more ? ' sub' : ''), '새 가문으로 다시 시작');
      b.onclick = () => { store('dik_save', null); newGame(); save(); run(); };
      const t = h('button', 'btn sub', '처음 화면으로');
      t.onclick = () => { store('dik_save', null); location.reload(); };
      const lg = h('button', 'btn sub', '대화 기록'); lg.onclick = logModal;
      const foot = h('div', 'pfoot');
      if (more) { const c = h('button', 'btn cont', '대를 잇는다 · ' + (S.gen + 1) + '대로'); c.onclick = () => { S.at = nextAt; save(); run(); }; foot.append(c); }
      foot.append(b, lg, t); sc.appendChild(foot);
      scene.appendChild(sc);
    });
  }

  // ---------- 제목 ----------
  function title() {
    S = null; B = null;
    setScene('title', 'home'); topbar.hidden = true;
    const saved = load();
    const box = h('div', 'tbox');
    box.innerHTML = '<div class="tsub">몰락한 검가, 대를 이어 벼리는 한 자루</div><h1>대를 잇는 검</h1>';
    const men = h('div', 'tmen');
    ['gu', 'haram', 'hero', 'soyul', 'mae'].forEach((k) => { const i = h('img'); i.alt = ''; i.src = SP.fighter(k); men.appendChild(i); });
    box.appendChild(men);
    const row = h('div', 'trow');
    if (saved) {
      const c = h('button', 'btn', '이어서 하기 (' + saved.gen + '대 ' + saved.hero.name + ')');
      c.onclick = () => { S = saved; regLooks(); run(); };
      row.appendChild(c);
    }
    // 이어 하던 사람도 도입 장면을 볼 수 있게
    if (saved) {
      const pv = h('button', 'btn sub', '처음 이야기 보기');
      pv.onclick = () => { cine(ST.prologue).then(title); };
      row.appendChild(pv);
    }
    const n = h('button', 'btn' + (saved ? ' sub' : ''), '새로 시작');
    n.onclick = () => {
      const go = () => { newGame(); save(); run(); };
      if (saved) openModal('새로 시작', '이어 하던 가문의 기록이 지워진다. 새로 시작할까?', [{ label: '새로 시작', fn: go }, { label: '그만두기', sub: true }]);
      else go();
    };
    row.appendChild(n);
    box.appendChild(row);
    scene.appendChild(box);
    const st = h('button', 'btn sub tset', '설정'); st.onclick = settingsModal; scene.appendChild(st);
    scene.appendChild(h('div', 'credit tfoot', '<a href="credits.html" target="_blank" rel="noopener">출처와 라이선스</a> · Created by gamtudyssam using AI · ' + D.VERSION));
  }

  title();
})();
