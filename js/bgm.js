// 대를 잇는 검: 배경음악(PixelLab, AI 생성). 처음 한 번은 앞부분부터 틀고, 그 뒤로는 [시작, 끝] 구간을 이어 돈다.
(function () {
  const LOOP = { title: [36.27, 95.769], road: [35.016, 91.031], battle: [34.644, 97.01], boss: [40.89, 95.732] };
  const VOL = 0.32, FADE = 1.2;
  let ctx = null, on = true, want = null, cur = null;
  const cache = {}; // 풀어 둔 곡은 크므로 최근 두 곡만 남긴다
  try { on = localStorage.getItem('dik_bgm') !== '0'; } catch (e) {}

  function load(n) {
    if (!cache[n]) {
      cache[n] = fetch('music/' + n + '.mp3').then((r) => r.arrayBuffer())
        .then((a) => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)));
      cache[n].catch(() => { delete cache[n]; });
    }
    return cache[n];
  }
  function fadeOut() {
    if (!cur) return;
    const t = ctx.currentTime, g = cur.gain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + FADE);
    cur.src.stop(t + FADE + 0.05); cur = null;
  }
  function update() {
    if (!ctx) return;
    if (!on || !want) { fadeOut(); return; }
    if (cur && cur.name === want) return;
    const n = want;
    load(n).then((buf) => {
      if (!on || want !== n || (cur && cur.name === n)) return;
      fadeOut();
      const src = ctx.createBufferSource(), gain = ctx.createGain(), t = ctx.currentTime;
      src.buffer = buf; src.loop = true; src.loopStart = LOOP[n][0]; src.loopEnd = LOOP[n][1];
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOL, t + FADE);
      src.connect(gain); gain.connect(ctx.destination); src.start();
      cur = { name: n, src, gain };
      Object.keys(cache).forEach((k) => { if (k !== n && Object.keys(cache).length > 2) delete cache[k]; });
    }).catch(() => {});
  }
  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
    update();
  }
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

  window.BGM = {
    init,
    play(n) { want = n; update(); },
    isOn() { return on; },
    setOn(v) { on = !!v; try { localStorage.setItem('dik_bgm', on ? '1' : '0'); } catch (e) {} update(); },
  };
})();
