// 대를 잇는 검: 전투 규칙. 화면과 무관하게 돌아가서 tools/sim.js(자동 대전)도 같이 쓴다.
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.DATA;

  function mkRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rng) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function unit(hp, maxHp) { return { hp, maxHp, block: 0, str: 0, weak: 0, vuln: 0, bleed: 0 }; }

  // pl: { hp, maxHp, deck:[카드 id], trait }
  function newBattle(pl, enemyId, rng) {
    const E = D.ENEMIES[enemyId];
    const b = {
      enemyId, rng, turn: 0, over: null, energy: 0, trait: pl.trait || null, aid: pl.aid || null,
      p: unit(pl.hp, pl.maxHp), e: unit(E.hp, E.hp),
      draw: shuffle(pl.deck.slice(), rng), hand: [], discard: [], exhaust: [],
      moves: E.moves, mi: 0, phase: 1,
    };
    if (b.trait === 'fierce') b.p.str = 1;
    if (b.aid === 'pill') b.p.str += 1;   // 동행(3장)
    if (b.aid === 'wolf') b.e.vuln = 2;
    const ev = startTurn(b);
    return { b, ev };
  }

  function intent(b) { return b.moves[b.mi % b.moves.length]; }

  function calcDmg(base, from, to) {
    let n = base + from.str;
    if (from.weak > 0) n = Math.floor(n * 0.75);
    if (to.vuln > 0) n = Math.floor(n * 1.5);
    return Math.max(0, n);
  }

  function hit(b, fromKey, toKey, base, ev) {
    const from = b[fromKey], to = b[toKey];
    const n = calcDmg(base, from, to);
    const blk = Math.min(to.block, n);
    to.block -= blk;
    const real = n - blk;
    to.hp = Math.max(0, to.hp - real);
    ev.push({ t: 'hit', to: toKey, n: real, blk });
    checkOver(b, ev);
  }
  function lose(b, key, n, ev, why) {
    const u = b[key];
    u.hp = Math.max(0, u.hp - n);
    ev.push({ t: 'lose', to: key, n, why });
    checkOver(b, ev);
  }
  function checkOver(b, ev) {
    if (b.over) return;
    if (b.e.hp <= 0) { b.over = 'win'; ev.push({ t: 'over', r: 'win' }); }
    else if (b.p.hp <= 0) { b.over = 'lose'; ev.push({ t: 'over', r: 'lose' }); }
    else if (b.phase === 1 && D.ENEMIES[b.enemyId].phase2 && b.e.hp * 2 <= b.e.maxHp) {
      b.phase = 2; b.moves = D.ENEMIES[b.enemyId].phase2; b.mi = 0;
      ev.push({ t: 'phase' });
    }
  }

  function drawCards(b, n, ev) {
    let got = 0;
    for (let i = 0; i < n; i++) {
      if (b.hand.length >= 10) break;
      if (!b.draw.length) {
        if (!b.discard.length) break;
        b.draw = shuffle(b.discard, b.rng); b.discard = [];
      }
      b.hand.push(b.draw.pop()); got++;
    }
    if (got) ev.push({ t: 'draw', n: got });
  }

  function startTurn(b) {
    const ev = [];
    b.turn++;
    b.p.block = 0;
    b.energy = 3 + (b.turn === 1 && b.trait === 'deep' ? 1 : 0) + (b.turn === 1 && b.aid === 'kin' ? 1 : 0);
    if (b.trait === 'grit') { b.p.block += 3; ev.push({ t: 'block', to: 'p', n: 3 }); }
    if (b.turn === 1 && b.aid === 'shield') { b.p.block += 8; ev.push({ t: 'block', to: 'p', n: 8 }); }
    if (b.p.bleed > 0) { lose(b, 'p', b.p.bleed, ev, 'bleed'); b.p.bleed--; }
    if (b.over) return ev;
    drawCards(b, 5 + (b.turn === 1 && b.trait === 'swift' ? 2 : 0) + (b.turn === 1 && b.aid === 'kin' ? 1 : 0), ev);
    return ev;
  }

  function canPlay(b, i) {
    const c = D.CARDS[b.hand[i]];
    return !!c && !b.over && !c.unplayable && c.cost <= b.energy;
  }

  function play(b, i) {
    const ev = [];
    if (!canPlay(b, i)) return ev;
    const id = b.hand.splice(i, 1)[0];
    const c = D.CARDS[id];
    b.energy -= c.cost;
    ev.push({ t: 'card', id });
    for (const f of c.fx) {
      if (b.over) break;
      if (f.dmg != null) for (let k = 0; k < (f.times || 1) && !b.over; k++) hit(b, 'p', 'e', f.dmg, ev);
      if (f.dmgRand) hit(b, 'p', 'e', f.dmgRand[0] + Math.floor(b.rng() * (f.dmgRand[1] - f.dmgRand[0] + 1)), ev);
      if (f.block) { b.p.block += f.block; ev.push({ t: 'block', to: 'p', n: f.block }); }
      if (f.vuln) { b.e.vuln += f.vuln; ev.push({ t: 'status', to: 'e', k: 'vuln', n: f.vuln }); }
      if (f.weak) { b.e.weak += f.weak; ev.push({ t: 'status', to: 'e', k: 'weak', n: f.weak }); }
      if (f.bleed) { b.e.bleed += f.bleed; ev.push({ t: 'status', to: 'e', k: 'bleed', n: f.bleed }); }
      if (f.str) { b.p.str += f.str; ev.push({ t: 'status', to: 'p', k: 'str', n: f.str }); }
      if (f.energy) b.energy += f.energy;
      if (f.heal) { const h = Math.min(f.heal, b.p.maxHp - b.p.hp); b.p.hp += h; ev.push({ t: 'heal', to: 'p', n: h }); }
      if (f.draw) drawCards(b, f.draw, ev);
      if (f.addCard) { b.discard.push(f.addCard); ev.push({ t: 'curse', id: f.addCard }); }
    }
    (c.exhaust ? b.exhaust : b.discard).push(id);
    return ev;
  }

  // 내 턴 끝 → 적 턴 → 다음 내 턴 시작까지. 화면은 { t:'enemyTurn' } 뒤의 사건을 적 연출로 보여 준다.
  function endTurn(b) {
    const ev = [];
    if (b.over) return ev;
    for (const id of b.hand) {
      const c = D.CARDS[id];
      if (c.endHurt && !b.over) lose(b, 'p', c.endHurt, ev, 'karma');
    }
    b.discard.push(...b.hand); b.hand = [];
    if (b.p.weak > 0) b.p.weak--;
    if (b.over) return ev;

    ev.push({ t: 'enemyTurn' });
    b.e.block = 0;
    if (b.e.bleed > 0) { lose(b, 'e', b.e.bleed, ev, 'bleed'); b.e.bleed--; }
    if (!b.over) {
      const m = intent(b);
      const phaseBefore = b.phase;
      ev.push({ t: 'move', m });
      if (m.block) { b.e.block += m.block; ev.push({ t: 'block', to: 'e', n: m.block }); }
      if (m.str) { b.e.str += m.str; ev.push({ t: 'status', to: 'e', k: 'str', n: m.str }); }
      if (m.atk != null) for (let k = 0; k < (m.times || 1) && !b.over; k++) hit(b, 'e', 'p', m.atk, ev);
      // 내 취약은 적의 공격을 받은 뒤에 줄어든다(공격 전에 줄이면 마지막 1은 한 번도 적용되지 않는다).
      if (b.p.vuln > 0) b.p.vuln--;
      if (!b.over) {
        if (m.weak) { b.p.weak += m.weak; ev.push({ t: 'status', to: 'p', k: 'weak', n: m.weak }); }
        if (m.vuln) { b.p.vuln += m.vuln; ev.push({ t: 'status', to: 'p', k: 'vuln', n: m.vuln }); }
        if (m.bleed) { b.p.bleed += m.bleed; ev.push({ t: 'status', to: 'p', k: 'bleed', n: m.bleed }); }
      }
      if (b.e.weak > 0) b.e.weak--;
      if (b.e.vuln > 0) b.e.vuln--;
      if (b.phase === phaseBefore) b.mi++;
    }
    if (!b.over) { ev.push({ t: 'playerTurn' }); ev.push(...startTurn(b)); }
    return ev;
  }

  // 적이 이번에 주려는 피해(힘·약화·내 취약 반영). 화면의 예고 표시에 쓴다.
  function intentDmg(b) {
    const m = intent(b);
    return m.atk == null ? null : calcDmg(m.atk, b.e, b.p);
  }

  // 카드 설명. b를 주면 힘·약화·취약을 반영한 숫자로 보여 준다.
  function describe(id, b) {
    const c = D.CARDS[id], parts = [];
    if (c.unplayable) parts.push('쓸 수 없음');
    if (c.endHurt) parts.push('턴이 끝날 때 손에 있으면 체력 -' + c.endHurt);
    for (const f of c.fx) {
      if (f.dmg != null) {
        const n = b ? calcDmg(f.dmg, b.p, b.e) : f.dmg;
        parts.push('피해 ' + n + (f.times > 1 ? ' ×' + f.times : ''));
      }
      if (f.dmgRand) parts.push('피해 ' + f.dmgRand[0] + '~' + f.dmgRand[1] + ' (그날 기분)');
      if (f.block) parts.push('방어 ' + f.block);
      if (f.vuln) parts.push('취약 ' + f.vuln);
      if (f.weak) parts.push('약화 ' + f.weak);
      if (f.bleed) parts.push('출혈 ' + f.bleed);
      if (f.str) parts.push('힘 +' + f.str);
      if (f.energy) parts.push('기 +' + f.energy);
      if (f.heal) parts.push('체력 ' + f.heal + ' 회복');
      if (f.draw) parts.push('카드 ' + f.draw + '장 뽑기');
      if (f.addCard) parts.push("'" + D.CARDS[f.addCard].name + "'이 덱에 섞임");
    }
    if (c.exhaust) parts.push('소멸');
    return parts.join(' · ');
  }

  const E = { mkRng, shuffle, newBattle, intent, intentDmg, canPlay, play, endTurn, describe, calcDmg };
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  else root.Engine = E;
})(typeof window !== 'undefined' ? window : globalThis);
