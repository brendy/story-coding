/* 소리: 음원 파일 없이 브라우저에서 직접 만든다(Web Audio).
 * 효과음은 Sound.fx(이름), 배경음악은 Sound.music(문제의 music 값)으로 켠다. */
(function () {
  'use strict';
  const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
  const RHYTHMS = [[0, 2, 4, 6], [0, 3, 4, 6], [0, 2, 3, 4], [0, 1, 2, 4, 6], [0, 4, 6, 7], [0, 3, 6]]; // 한 마디를 8칸으로 나눈 자리
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function tone(ctx, out, t, o) {
    const osc = ctx.createOscillator(), g = ctx.createGain(), a = o.attack || 0.008;
    osc.type = o.wave || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.02, o.len));
    osc.connect(g).connect(out); osc.start(t); osc.stop(t + Math.max(a + 0.02, o.len) + 0.03);
  }
  function noise(ctx, out, t, len, freq, vol) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(out); s.start(t);
  }

  const run = (list, gap, o) => (c, d, t) => list.forEach((m, i) => tone(c, d, t + i * gap, Object.assign({ f: hz(m), len: 0.2, vol: 0.3, wave: 'triangle' }, o)));
  const FX = {
    step(c, d, t, story) { // 이야기마다 발소리가 다르다: 풀밭, 대리석, 바퀴, 물방울
      if (story === 'museum') tone(c, d, t, { f: 900, to: 420, len: 0.05, vol: 0.22, wave: 'triangle' });
      else if (story === 'mars') tone(c, d, t, { f: 130, to: 90, len: 0.1, vol: 0.4, wave: 'triangle' });
      else if (story === 'sea') tone(c, d, t, { f: 320, to: 760, len: 0.09, vol: 0.2 });
      else noise(c, d, t, 0.07, 900, 0.6);
    },
    turn(c, d, t) { tone(c, d, t, { f: 420, to: 560, len: 0.07, vol: 0.18 }); },
    take: run([76, 83], 0.06, { len: 0.16 }),
    put: run([71, 64], 0.06, { len: 0.16 }),
    report: run([72, 72, 79], 0.09, { len: 0.12, vol: 0.22 }),
    hint: run([79, 84], 0.09, { len: 0.3, vol: 0.2, wave: 'sine' }),
    bump(c, d, t) { tone(c, d, t, { f: 150, to: 55, len: 0.24, vol: 0.55, wave: 'triangle' }); noise(c, d, t, 0.12, 260, 0.7); },
    lose: run([64, 60], 0.18, { len: 0.32, vol: 0.26 }),
    win: run([60, 64, 67, 72, 76, 79, 84], 0.09, { len: 0.42, vol: 0.26 }),
  };

  /** 문제의 music 값 → 8마디 곡. 같은 값이면 언제나 같은 곡이 나온다. */
  function compose(m) {
    let s = m.seed * 7919 + 17;
    const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
    const scale = MODES[m.mode], note = (deg, base) => base + scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
    const e = 30 / m.bpm, bar = e * 8, ev = [];
    const phrase = () => { const r = RHYTHMS[rnd(RHYTHMS.length)]; let p = [0, 2, 4, 7][rnd(4)]; return r.map((at, i) => { if (i) p = Math.max(-2, Math.min(9, p + [-2, -1, -1, 1, 1, 2][rnd(6)])); return { at, p }; }); };
    const A = phrase(), B = phrase(), C = phrase(), form = [A, B, A, C, A, B, C, null];
    const lead = m.root + 12 * Math.round((72 - m.root) / 12), low = m.root - 12 * Math.round((m.root - 43) / 12), mid = low + 12;
    for (let b = 0; b < 8; b++) {
      const root = m.prog[b % 4], t = b * bar;
      ev.push({ t, f: hz(note(root, low)), len: e * 3.6, vol: 0.34, wave: 'triangle' }, { t: t + e * 4, f: hz(note(root + 4, low)), len: e * 3, vol: 0.24, wave: 'triangle' });
      [0, 2, 4].forEach((k) => ev.push({ t, f: hz(note(root + k, mid)), len: bar * 0.95, vol: 0.055, wave: 'sine', attack: 0.15 }));
      for (let i = 1; i < 8; i += 2) ev.push({ t: t + e * i, f: hz(note(root + [2, 4, 7, 4][(i - 1) / 2], mid + 12)), len: e * 0.9, vol: 0.05, wave: 'sine' });
      const vol = m.wave === 'square' ? 0.05 : m.wave === 'triangle' ? 0.16 : 0.18;
      if (!form[b]) ev.push({ t, f: hz(note(0, lead)), len: e * 6, vol, wave: m.wave, lead: true });
      else form[b].forEach((n, i) => {
        const next = form[b][i + 1] ? form[b][i + 1].at : 8;
        const deg = i === 0 ? root + [0, 2, 4][((n.p % 3) + 3) % 3] : n.p; // 마디 첫 음은 화음에 맞춘다
        ev.push({ t: t + e * n.at, f: hz(note(deg, lead)), len: e * Math.min(3, next - n.at) * 0.95, vol, wave: m.wave, lead: true });
      });
    }
    return { events: ev.sort((x, y) => x.t - y.t), length: bar * 8 };
  }

  let ctx = null, fxBus, musicBus, track = null, want = null, timer = null, last = {};
  const cfg = () => Store.sound;
  const level = (kind) => cfg()[kind + 'On'] ? Math.pow(cfg()[kind + 'Vol'] / 100, 1.6) : 0;

  function wake() { // 브라우저는 사용자가 한 번 누른 뒤에만 소리를 허락한다
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const limit = ctx.createDynamicsCompressor(); limit.connect(ctx.destination);
      fxBus = ctx.createGain(); musicBus = ctx.createGain(); fxBus.connect(limit); musicBus.connect(limit);
      fxBus.gain.value = level('fx'); musicBus.gain.value = level('music');
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    if (want && !track) start();
  }
  function stop() {
    clearInterval(timer); timer = null;
    if (!track) return;
    const g = track.out; track = null;
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(() => g.disconnect(), 900);
  }
  function start() {
    if (!ctx || !want || !cfg().musicOn) return;
    const out = ctx.createGain(), song = compose(want); out.connect(musicBus);
    track = { out, song, i: 0, loop: 0, t0: ctx.currentTime + 0.15 };
    const fill = () => {
      const T = track; if (!T) return;
      while (T.t0 + T.song.events[T.i].t < ctx.currentTime + 0.5) {
        const e = T.song.events[T.i], at = T.t0 + e.t;
        // 세 번에 한 번은 가락을 쉬어 오래 들어도 덜 질린다
        if (at >= ctx.currentTime - 0.05 && !(e.lead && T.loop % 3 === 2)) tone(ctx, T.out, Math.max(at, ctx.currentTime), e);
        if (++T.i === T.song.events.length) { T.i = 0; T.loop++; T.t0 += T.song.length; }
      }
    };
    fill(); timer = setInterval(fill, 120);
  }

  window.Sound = {
    fx(name, story) {
      if (!ctx || !cfg().fxOn || ctx.state !== 'running') return;
      const now = ctx.currentTime; if (now - (last[name] || -1) < 0.06) return; // 빠르게 재생할 때 겹치지 않게
      last[name] = now; FX[name](ctx, fxBus, now + 0.005, story);
    },
    /** 같은 곡이면 이어서 틀고, null이면 끈다 */
    music(m) { if (m === want) return; if (track) stop(); want = m; if (want) start(); },
    apply() {
      if (!ctx) return;
      fxBus.gain.setTargetAtTime(level('fx'), ctx.currentTime, 0.02); musicBus.gain.setTargetAtTime(level('music'), ctx.currentTime, 0.05);
      if (cfg().musicOn) { if (!track) start(); } else stop();
    },
    get playing() { return !!track; },
    _test: { FX, compose, tone },
  };
  ['pointerdown', 'keydown'].forEach((e) => addEventListener(e, wake, true));
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
})();
