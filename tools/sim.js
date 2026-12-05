// 자동 대전으로 균형 확인: node tools/sim.js [판 수]
// 보통 실력의 탐욕 AI가 1대→2대 전체를 돈다. 싸움별 승률과 남은 체력을 본다.
const D = require('../js/data.js');
require('../js/data2.js');
require('../js/data3.js');
require('../js/data4.js');
const E = require('../js/engine.js');
if (process.env.SIMTUNE) D.applyTune(JSON.parse(process.env.SIMTUNE));   // 난이도 시험용

const N = +process.argv[2] || 4000;

function cardScore(b, id) {
  const c = D.CARDS[id];
  const m = E.intent(b);
  const per = E.intentDmg(b);
  let incoming = per == null ? 0 : per * (m.times || 1);
  incoming = Math.max(0, incoming - b.p.block);
  let s = 0, dmg = 0;
  for (const f of c.fx) {
    if (f.dmg != null) dmg += E.calcDmg(f.dmg, b.p, b.e) * (f.times || 1);
    if (f.dmgRand) dmg += E.calcDmg((f.dmgRand[0] + f.dmgRand[1]) / 2, b.p, b.e);
    if (f.block) s += Math.min(f.block, incoming) * 1.15 + 0.2;
    if (f.vuln) s += 4;
    if (f.weak) s += per == null ? 1 : incoming * 0.25 + 1;
    if (f.bleed) s += f.bleed * 1.5;
    if (f.str) s += b.turn <= 3 ? 8 : 2;
    if (f.energy) s += 4;
    if (f.heal) s += Math.min(f.heal, b.p.maxHp - b.p.hp);
    if (f.draw) s += 3 * f.draw;
    if (f.addCard) s -= 3;
  }
  if (dmg >= b.e.hp + b.e.block) s += 1000;
  s += Math.max(0, dmg - b.e.block * 0.5);
  return s / Math.max(c.cost, 0.6);
}

function fight(pl, enemyId, rng) {
  const { b } = E.newBattle(pl, enemyId, rng);
  let guard = 0;
  while (!b.over && guard++ < 200) {
    for (;;) {
      let best = -1, bs = 0.5;
      for (let i = 0; i < b.hand.length; i++) {
        if (!E.canPlay(b, i)) continue;
        const s = cardScore(b, b.hand[i]);
        if (s > bs) { bs = s; best = i; }
      }
      if (best < 0 || b.over) break;
      E.play(b, best);
    }
    if (!b.over) E.endTurn(b);
  }
  return { win: b.over === 'win', hp: b.p.hp, turns: b.turn };
}

const pick = (a, rng) => a[Math.floor(rng() * a.length)];
const stat = {};
function rec(k, win, hp) {
  const s = stat[k] || (stat[k] = { n: 0, w: 0, hp: 0 });
  s.n++; if (win) { s.w++; s.hp += hp; }
}

function train(h, key, rng) {
  if (key === 'sword') h.deck.push(pick(D.ATTACK_POOL, rng));
  if (key === 'inner') { h.maxHp += 8; h.hp += 8; }
  if (key === 'spar') { h.deck.push('counter'); h.bondGu++; }
  if (key === 'chicken') h.deck.push('chicken');
  if (key === 'drink') { h.deck.push('drunk'); h.bondGu++; }
  if (key === 'herb') { h.mae = true; h.maxHp += 4; h.hp += 4; }
  if (key === 'copy') { for (const id of ['slash', 'guard']) { const i = h.deck.indexOf(id); if (i >= 0) h.deck.splice(i, 1); } }
}
function rest(h) { h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * (h.mae ? D.REST_HEAL_MAE : D.REST_HEAL))); }
function reward(h, rng) { h.deck.push(pick(D.REWARD_POOL, rng)); }

function fightRec(h, id, rng, label) {
  const r = fight(h, id, rng); rec(label, r.win, r.hp); h.hp = r.hp;
  if (r.win && h.trait === 'mend') h.hp = Math.min(h.maxHp, h.hp + 6);
  if (r.win && h.aid === 'cook') h.hp = Math.min(h.maxHp, h.hp + D.COOK_HEAL);
  return r.win;
}
function heal(h, ratio) { h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * ratio)); }
function train2(h, key, rng) {
  if (key === 'cook') h.deck.push('lid');
  else if (key === 'seoSpar') h.deck.push(pick(D.RARE_POOL, rng));
  else if (key === 'grave') { h.deck.push('ally'); h.maxHp += 3; h.hp += 3; }
  else if (key === 'teach') { h.deck.push('read'); h.maxHp += 5; h.hp += 5; }
  else if (key === 'shrine') h.deck.push('anc_' + pick(['first'].concat(Object.keys(D.TRAITS)), rng));
  else if (key === 'ledger') { h.deck.push('ledger'); h.maxHp += 3; h.hp += 3; }
  else if (key === 'pot') h.deck.push('bigpot');
  else if (key === 'drill') { h.deck.push('formation'); h.maxHp += 4; h.hp += 4; }
  else train(h, key, rng);
}
// 한 계절: 수련과 인연 가운데 세 가지를 아무렇게나 고른다
function season(h, s, rng) {
  const opts = s.picks.concat(s.bonds || []); E.shuffle(opts, rng);
  for (const k of opts.slice(0, D.SEASON_SLOTS)) {
    const B = D.BONDS[k];
    if (!B) { train2(h, k, rng); continue; }
    const f = B.fx;
    if (f.maxHp) { h.maxHp += f.maxHp; h.hp += f.maxHp; }
    if (f.card) h.deck.push(f.card);
    if (f.remove) { const i = h.deck.indexOf(f.remove); if (i >= 0) h.deck.splice(i, 1); }
    if (f.gu) h.bondGu = (h.bondGu || 0) + f.gu;
    if (f.kid) { h.kid = h.kid || {}; h.kid[f.kid] = (h.kid[f.kid] || 0) + 1; }
  }
}
// 계승: 비전 n장 + 가전 + 업
function inherit(old, n, rng) {
  const trait = pick(Object.keys(D.TRAITS), rng);
  const elig = old.deck.filter((id) => !D.STARTER.includes(id) && id !== 'karma' && D.CARDS[id].kind !== '가전');
  E.shuffle(elig, rng);
  const g = { trait, mae: old.mae, bondGu: old.bondGu,
    maxHp: D.HERO_HP + (trait === 'sturdy' ? 12 : 0) + Math.floor((old.maxHp - D.HERO_HP) / 2),
    deck: D.STARTER.concat(elig.slice(0, n), old.deck.filter((id) => D.CARDS[id].kind === '가전')) };
  if (old.deck.includes('karma')) g.deck.push('karma');
  g.hp = g.maxHp;
  return g;
}
function applyEvent(h, o, rng) {
  if (o.hp) h.hp = Math.max(1, h.hp + o.hp);
  if (o.heal) h.hp = Math.min(h.maxHp, h.hp + o.heal);
  if (o.maxHp) { h.maxHp += o.maxHp; h.hp += o.maxHp; }
  if (o.card) h.deck.push(o.card);
  if (o.rare) h.deck.push(pick(D.RARE_POOL, rng));
  if (o.remove) { const i = h.deck.indexOf(o.remove); if (i >= 0) h.deck.splice(i, 1); }
}
// 2장 원정. story(stage, h) 가 false를 돌려주면 쓰러진 것.
function expedition(h, gen, rng, story) {
  const P = D.PLANS[gen], seen = [];
  for (const st of P.stages) {
    if (st.story) { if (!story(st.story)) return false; continue; }
    if (st.boss) return fightRec(h, st.boss, rng, gen + '대 ' + D.ENEMIES[st.boss].name + '(보스)');
    const t = pick(st.fork, rng);
    if (t === 'fight' || t === 'elite') {
      const pool = P.pool.filter((id) => !seen.includes(id));
      const id = t === 'elite' ? P.elite : pick(pool.length ? pool : P.pool, rng);
      seen.push(id);
      if (!fightRec(h, id, rng, gen + '대 ' + (t === 'elite' ? '강적' : '일반'))) return false;
      heal(h, h.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL);
      h.deck.push(pick(gen >= 5 ? D.REWARD_POOL3 : D.REWARD_POOL2, rng));
      if (t === 'elite') { h.deck.push(pick(gen >= 5 ? D.RARE_POOL3 : D.RARE_POOL, rng)); h.maxHp += D.ELITE_HP; h.hp += D.ELITE_HP; }
    } else if (t === 'rest') heal(h, D.CAMP_HEAL);
    else applyEvent(h, pick(pick(Object.values(D.EVENTS), rng).opts, rng), rng);
  }
  return true;
}

function run(seed) {
  const rng = E.mkRng(seed);
  // 1대
  const h = { hp: D.HERO_HP, maxHp: D.HERO_HP, deck: D.STARTER.slice(), bondGu: 0, mae: false };
  for (const s of D.SEASONS) season(h, s, rng);
  const spar = (id, prize) => { const x = fight(h, id, rng); rec('1대 ' + D.ENEMIES[id].name, x.win, x.hp); if (x.win) h.deck.push(prize); };
  spar('guSpar', 'focus');
  if (h.bondGu >= 2) h.deck.push('ally');
  let alive = true, killed = null, bossWin = false;
  let r = fight(h, 'bandit', rng); rec('1대 산적', r.win, r.hp); alive = r.win; h.hp = r.hp;
  if (alive) {
    reward(h, rng); rest(h);
    if (rng() < 0.5) h.deck.push('ladle'); else h.hp = Math.min(h.maxHp, h.hp + 14);
    spar('yeom', 'guest');
  }
  if (alive) { r = fight(h, 'doyun', rng); rec('1대 도윤', r.win, r.hp); alive = r.win; h.hp = r.hp; }
  if (alive) {
    killed = rng() < 0.5; if (killed) h.deck.push('grudge');
    reward(h, rng); rest(h);
    r = fight(h, 'gwak', rng); rec('1대 곽창(보스)', r.win, r.hp); bossWin = r.win; h.hp = r.hp;
  }
  // 2대
  const heir = pick(Object.keys(D.HEIRS), rng);
  const special = h.deck.filter((id) => !D.STARTER.includes(id) && !['grudge', 'karma', 'ally', 'debt'].includes(id));
  E.shuffle(special, rng);
  const g = { maxHp: D.HERO_HP + (heir === 'haram' ? 12 : 0) + ((h.kid || {})[heir] >= 2 ? D.KID_BONUS : 0) + Math.floor((h.maxHp - D.HERO_HP) / 2), deck: D.STARTER.concat(special.slice(0, 2)),
    trait: D.HEIRS[heir].trait, bondGu: h.bondGu, mae: h.mae };
  g.hp = g.maxHp;
  if (killed === true) g.deck.push('grudge', 'karma'); else if (killed === false) g.deck.push('debt');
  if (bossWin) g.deck.push('yeonbi');
  if (h.bondGu >= 2) g.deck.push('ally');
  season(g, D.SEASON_G2, rng);
  const first = killed === true ? 'dojin' : 'chasers';
  let ok = fightRec(g, first, rng, '2대 첫 싸움');
  if (ok) { reward(g, rng); rest(g); ok = fightRec(g, 'hobeop', rng, '2대 호법'); }
  if (ok) { reward(g, rng); rest(g); ok = fightRec(g, 'heukrang', rng, '2대 흑랑(최종)'); }
  const group = !ok ? 'lose' : rng() < 0.5 ? 'killed' : 'spared';

  // 3대
  const c = inherit(g, 3, rng);
  for (const s of D.SEASONS_G3) season(c, s, rng);
  let cut = false;
  const win3 = expedition(c, 3, rng, () => { cut = rng() < 0.5; if (cut) c.deck.push('sever'); return true; });
  rec('3대: 설연까지 이김', win3, c.hp);
  if (win3) c.deck.push('yeonbi2');
  const seo = cut ? 'foe' : group === 'spared' ? 'ally' : 'torn';

  // 4대
  const d = inherit(c, 3, rng);
  for (const s of D.SEASONS_G4) season(d, s, rng);
  const win4 = expedition(d, 4, rng, () => {
    if (seo === 'ally') { d.deck.push('backsword'); return true; }
    if (seo === 'torn') { if (!fightRec(d, 'seorangTorn', rng, '4대 서랑(망설임)')) return false; d.deck.push('backsword'); }
    else if (!fightRec(d, 'seorang', rng, '4대 서랑(적)')) return false;
    heal(d, d.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL);
    return true;
  });
  rec('4대: 백무극까지 이김', win4, d.hp);

  // 5대
  const e5 = inherit(d, 3, rng);
  for (const s of D.SEASONS_G5) season(e5, s, rng);
  e5.aid = pick(['cook', 'shield', seo === 'foe' ? 'pill' : 'wolf'], rng);
  let recd = false;
  const win5 = expedition(e5, 5, rng, () => { recd = rng() < 0.5; if (!recd) e5.deck.push('houselaw'); return true; });
  rec('5대: 이호까지 이김', win5, e5.hp);
  if (win5) e5.deck.push('yeonbi3');

  // 6대
  const f6 = inherit(e5, 3, rng);
  for (const s of D.SEASONS_G6) season(f6, s, rng);
  f6.aid = pick(['cook', 'shield', recd ? 'kin' : seo === 'foe' ? 'pill' : 'wolf'], rng);
  const win6 = expedition(f6, 6, rng, () => {
    if (recd) { f6.deck.push('kinblade'); return true; }
    if (!fightRec(f6, 'rival', rng, '6대 곁가지')) return false;
    heal(f6, f6.mae ? D.FIGHT_HEAL_MAE : D.FIGHT_HEAL);
    return true;
  });
  rec('6대: 무명까지 이김', win6, f6.hp);
}

for (let i = 0; i < N; i++) run(1000 + i);
console.log('판 수', N);
for (const k of Object.keys(stat)) {
  const s = stat[k];
  console.log(k.padEnd(16), '도달', String(s.n).padStart(5), ' 승률', (100 * s.w / s.n).toFixed(1).padStart(5) + '%', ' 이겼을 때 남은 체력', s.w ? (s.hp / s.w).toFixed(1) : '-');
}
