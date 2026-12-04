// 대를 잇는 검: 소리. 효과음은 mp3(Kenney, CC0), 승리·패배 가락은 코드로 직접 만든다.
// 아이패드는 첫 터치 전에는 소리가 안 나므로 첫 터치에서 init()을 부른다.
(function () {
  const FILES = ['click', 'card', 'slash1', 'slash2', 'hurt', 'block', 'draw', 'heavy', 'page'];
  const VOL = { click: 0.5, card: 0.5, slash1: 0.7, slash2: 0.7, hurt: 0.8, block: 0.5, draw: 0.6, heavy: 0.8, page: 0.5 };
  let ctx = null, on = true;
  const buf = {};
  try { on = localStorage.getItem('dik_sound') !== '0'; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }
    FILES.forEach((n) => {
      fetch('sounds/' + n + '.mp3').then((r) => r.arrayBuffer())
        .then((a) => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
        .then((b) => { buf[n] = b; }).catch(() => {});
    });
  }
  function play(n, rate) {
    if (!on || !ctx || !buf[n]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = rate || (0.94 + Math.random() * 0.12);
    g.gain.value = VOL[n] || 0.6;
    s.connect(g); g.connect(ctx.destination); s.start();
  }
  // 5음계 가락(뜯는 소리)
  function tune(notes, step) {
    if (!on || !ctx) return;
    const t0 = ctx.currentTime + 0.02;
    notes.forEach((f, i) => {
      if (!f) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      const t = t0 + i * step;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.75);
    });
  }
  window.SFX = {
    init, play,
    win() { tune([294, 330, 392, 440, 588, 0, 588, 660, 784], 0.13); },
    lose() { tune([440, 392, 330, 294, 0, 220], 0.24); },
    heal() { tune([588, 784], 0.09); },
    isOn() { return on; },
    setOn(v) { on = !!v; try { localStorage.setItem('dik_sound', on ? '1' : '0'); } catch (e) {} },
  };
})();
