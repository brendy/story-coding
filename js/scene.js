/* 화면을 꾸미는 캐릭터와 장면: 눈 깜박임, 첫 화면 무대, 이야기 배경, 표지 속 산책, 윗줄 길 */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // 결말에 정체가 밝혀지는 인물은 문제를 풀기 전 화면에 내보내지 않는다
  const SECRET = ['wolfgran', 'momturtle', 'ttoreu', 'signal'];
  const PICK = ['sori', 'wolf', 'granny', 'hangyeol', 'cat', 'robot', 'dodam', 'captain', 'sub', 'chorong', 'octo', 'director', 'guard', 'ppippo', 'doldol'];
  const LINES = {
    sori: ['빵이 식기 전에 출발!', '한 번에 한 칸씩이야.'], wolf: ['꼬르륵… 아무 소리도 안 났어!', '나 안 배고파. 진짜로.'],
    hangyeol: ['범인은 이 안에 있어요.', '단서는 늘 바닥에 있죠.'], cat: ['야옹. 난 몰라.', '그 털 뭉치, 내 거 아닌데.'],
    dodam: ['대장님, 들리세요?', '바퀴 점검 완료!'], ppippo: ['택배 왔습니다! 삐뽀!', '문 앞에 두고 갈게요.'], captain: ['산소가 얼마 안 남았어.', '밖에서 노크 소리가 나…'],
    sub: ['출발 준비 완료!', '오늘도 바다 청소다!'], chorong: ['우리 엄마 보셨어요?', '저도 같이 갈래요!'],
  };
  const GUIDE = { forest: 'granny', museum: 'cat', mars: 'captain', sea: 'octo' };
  const HEROES = { forest: 'sori', museum: 'hangyeol', mars: 'dodam', sea: 'sub' };
  const PAIR = { forest: ['sori', 'wolf'], museum: ['hangyeol', 'cat'], mars: ['dodam', 'ppippo'], sea: ['sub', 'chorong'] };

  /** 살아 있는 얼굴: 눈동자에 표시를 달아 깜박이고 마우스를 따라 보게 한다 */
  let seed = 0;
  function face(id, cls) {
    const body = FACES[id].replace(/<circle ([^>]*fill="#1D1A1A")/g, '<circle class="eye" $1').replace(/<rect ([^>]*fill="#6EE7D2")/g, '<rect class="eye" $1');
    seed = (seed + 1) % 11;
    return `<svg class="face ${cls || ''}" style="--d:${-seed * 0.73}s" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- 이야기별 배경 ---------- */
  const tree = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -60L16 -34H8L22 -12H4V0H-4V-12H-22L-8 -34H-16Z" fill="${c}"/>`;
  const SCENE = {
    forest: { sky: '#8E2C25', body: `<circle cx="520" cy="46" r="26" fill="#F6D9A0"/><path d="M0 170Q150 110 310 160T600 140V232H0Z" fill="#74211C"/>${[20, 75, 130, 470, 525, 580].map((x, i) => tree(x, 178 + (i % 3) * 7, 1.25 + (i % 2) * 0.4, '#5E1915')).join('')}<path d="M0 200Q180 176 330 196T600 188V232H0Z" fill="#4B1310"/>` },
    museum: { sky: '#463C75', body: `<path d="M60 0L190 232H-10ZM540 0L610 232H410Z" fill="#F2D98A" fill-opacity=".14"/>${[14, 92, 480, 558].map((x) => `<rect x="${x}" y="52" width="28" height="160" fill="#3A3163"/><rect x="${x - 6}" y="42" width="40" height="12" fill="#322A57"/>`).join('')}<rect y="204" width="600" height="28" fill="#2B2450"/>` },
    mars: { sky: '#A24A22', body: '<circle cx="86" cy="50" r="20" fill="#F2C79A"/><circle cx="126" cy="34" r="7" fill="#F2C79A"/><path d="M0 160Q90 116 190 156T400 146T600 128V232H0Z" fill="#873A18"/><path d="M0 200Q170 168 320 198T600 180V232H0Z" fill="#6B2B10"/><ellipse cx="490" cy="206" rx="46" ry="7" fill="#571F0A"/><ellipse cx="80" cy="214" rx="34" ry="6" fill="#571F0A"/>' },
    sea: { sky: '#0C6270', body: `<path d="M90 0L160 232H20ZM300 0L420 232H230ZM520 0L600 232H480Z" fill="#fff" fill-opacity=".07"/><path d="M0 204Q160 180 320 202T600 192V232H0Z" fill="#074550"/>${[24, 60, 540, 574].map((x, i) => `<path class="weed" style="--d:${-i}s" d="M${x} 214q-12 -22 0 -42t0 -44" stroke="#0A5864" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}${[70, 200, 420, 530].map((x, i) => `<circle class="bub" style="--d:${-i * 1.7}s" cx="${x}" cy="210" r="${4 + i % 3 * 2}" fill="none" stroke="#BFE9EF" stroke-width="2"/>`).join('')}` },
  };
  const scene = (id) => { const s = SCENE[id] || SCENE.forest; return `<svg class="scenery" viewBox="0 0 600 232" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="600" height="232" fill="${s.sky}"/>${s.body}</svg>`; };

  /* ---------- 첫 화면 무대 ---------- */
  const PERCH = [['forest', 'move()', ['sori', 'wolf']], ['museum', 'if', ['cat', 'hangyeol']], ['mars', 'while', ['dodam', 'ppippo']], ['sea', 'def', ['chorong', 'sub']]];
  const actor = (id) => `<button class="actor a-${id}" data-who="${id}">${face(id)}</button>`;
  const stage = () => `<div class="stage">${PERCH.map(([id, code, who], i) => `<div class="perch p${i} t-${id}"><div class="crew">${who.map(actor).join('')}</div><div class="cmd" aria-hidden="true">${code}</div></div>`).join('')}</div>`;
  /* ---------- 시각에 따라 바뀌는 하늘 ---------- */
  // [시각, 하늘 위, 하늘 아래, 먼 언덕, 가까운 언덕, 별, 구름]. 글자가 늘 잘 읽히도록 밝고 어두움은 해 뜰 때와 질 때 짧게 바뀐다
  const SKY = [
    [0, '#0C2832', '#17424E', '#1B4F5B', '#0E313B', 1, 0], [4.8, '#0C2832', '#17424E', '#1B4F5B', '#0E313B', 1, 0],
    [5.7, '#26315C', '#74486F', '#3A3B60', '#262B4A', 0.5, 0], [6.3, '#45477C', '#A05268', '#53456A', '#383454', 0.15, 0],
    [6.45, '#C9BCDC', '#FFD0A6', '#D9BFA0', '#B9AE8C', 0, 0.35], [8.5, '#9FD6F2', '#DFF3FA', '#A9DBA4', '#80C396', 0, 1],
    [16, '#9FD6F2', '#DFF3FA', '#A9DBA4', '#80C396', 0, 1], [17.5, '#B4D6E6', '#FFE2AE', '#CDD193', '#AAB97C', 0, 0.8],
    [18.1, '#EFC0A4', '#FFC88C', '#DDB184', '#BE9A74', 0, 0.35], [18.25, '#54406E', '#AC4D50', '#5C3757', '#3F2946', 0.15, 0],
    [19.2, '#1D2B52', '#583E67', '#2D355B', '#1A2742', 0.6, 0], [20.2, '#0C2832', '#17424E', '#1B4F5B', '#0E313B', 1, 0], [24, '#0C2832', '#17424E', '#1B4F5B', '#0E313B', 1, 0],
  ];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const night = () => {
    const rnd = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    let s = '';
    for (let i = 1; i < 60; i++) for (const k of [0, 1440]) s += `<circle class="star" style="--d:${-(i * 37 % 50) / 10}s" cx="${Math.round(rnd(i) * 1440) - k}" cy="${Math.round(rnd(i + 200) * 330)}" r="${1 + (i % 3) * 0.7}"/>`;
    const cloud = (y, k, t, d) => `<g class="cloud" style="--t:${t}s;--d:${d}s"><path transform="translate(0 ${y}) scale(${k})" d="M20 60A22 22 0 0 1 26 18A32 32 0 0 1 86 12A26 26 0 0 1 128 26A18 18 0 0 1 132 60Z"/></g>`;
    let rays = ''; for (let i = 0; i < 12; i++) rays += `<path d="M50 3V13" transform="rotate(${i * 30} 50 50)"/>`;
    return `<div class="sky"><svg class="night" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g class="stars">${s}</g><g class="clouds">${cloud(60, 1.3, 120, -20)}${cloud(150, 0.9, 170, -110)}${cloud(24, 0.8, 145, -88)}</g></svg>
      <button class="orb sun" aria-label="해. 누르면 하루가 빠르게 지나가요" title="누르면 하루가 빠르게 지나가요"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="rays" stroke="#FFB52E" stroke-width="6" stroke-linecap="round">${rays}</g><circle cx="50" cy="50" r="31" fill="#FFCF4A"/><circle cx="40" cy="47" r="3.6" fill="#5A3A00"/><circle cx="60" cy="47" r="3.6" fill="#5A3A00"/><path d="M40 57Q50 66 60 57" stroke="#5A3A00" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="32" cy="55" r="4" fill="#FF9F43"/><circle cx="68" cy="55" r="4" fill="#FF9F43"/></svg></button>
      <button class="orb moon" aria-label="달. 누르면 하루가 빠르게 지나가요" title="누르면 하루가 빠르게 지나가요"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="#F8E3B0"/><circle cx="34" cy="30" r="7" fill="#EBCF92"/><circle cx="68" cy="70" r="6" fill="#EBCF92"/><circle cx="72" cy="36" r="4" fill="#EBCF92"/><path d="M33 50Q39 55 45 50M55 50Q61 55 67 50" stroke="#8A6B2E" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M45 61Q50 65 55 61" stroke="#8A6B2E" stroke-width="3" fill="none" stroke-linecap="round"/></svg></button>
      <svg class="night hills" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="h1" d="M0 420Q240 330 520 400T1010 380T1440 350V520H0Z"/><path class="h2" d="M0 470Q300 410 640 456T1440 430V520H0Z"/></svg></div>`;
  };
  /** 시각(0~24)에 맞춰 하늘을 칠한다 */
  function paint(lead, hour) {
    const h = ((hour % 24) + 24) % 24, j = SKY.findIndex((k) => k[0] > h), a = SKY[j - 1], b = SKY[j], t = (h - a[0]) / (b[0] - a[0]);
    const col = (i) => { const x = rgb(a[i]), y = rgb(b[i]); return x.map((v, k) => Math.round(v + (y[k] - v) * t)); }, num = (i) => a[i] + (b[i] - a[i]) * t;
    const c = [1, 2, 3, 4].map(col), css = (v) => `rgb(${v})`, st = lead.querySelector('.stage'), $ = (s) => lead.querySelector(s);
    lead.style.background = `linear-gradient(${css(c[0])}, ${css(c[1])} 85%)`;
    $('.h1').style.fill = css(c[2]); $('.h2').style.fill = css(c[3]);
    $('.stars').style.opacity = num(5); $('.stars').setAttribute('transform', `translate(${(h / 24 * 1440).toFixed(1)} 0)`); $('.clouds').style.opacity = num(6);
    // 흰 글자와 짙은 글자 가운데 가장 읽기 어려운 곳에서도 더 또렷한 쪽을 고른다
    const L = c.map(lum), white = 1.05 / (Math.max(...L) + 0.05), ink = (Math.min(...L) + 0.05) / (lum([23, 38, 45]) + 0.05);
    lead.classList.toggle('light', ink > white);
    // 해와 달은 캐릭터 무대 위로 떠서 언덕 뒤로 진다
    const r = lead.getBoundingClientRect(), s = st.getBoundingClientRect(), low = r.height * 0.84, size = $('.sun').offsetWidth;
    const put = (el, p) => {
      const up = p > 0 && p < 1; el.style.visibility = up ? '' : 'hidden'; if (!up) return;
      const top = s.top - r.top + size * 0.15, x = s.left - r.left + s.width * (0.02 + p * 0.72), y = low - Math.sin(Math.PI * p) ** 0.55 * (low - top);
      el.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px)`;
    };
    put($('.sun'), (h - 5.9) / 12.6); put($('.moon'), ((h - 18.2 + 24) % 24) / 12);
  }
  /** 기기의 시계를 따라간다. 해나 달을 누르면 하루가 한 바퀴 돈다 */
  function skyOn(lead) {
    const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    let spin = 0, extra = 0;
    const draw = () => { if (!spin) paint(lead, now() + extra); };
    const day = () => {
      Sound.fx('hint'); if (spin) return;
      if (calm.matches) { extra = (extra + 6) % 24; draw(); return; } // 움직임을 줄인 기기에서는 여섯 시간씩 건너뛴다
      const from = now(), t0 = performance.now();
      const go = (ts) => { const p = Math.min(1, Math.max(0, (ts - t0) / 14000)); paint(lead, from + 24 * p); if (p < 1) spin = requestAnimationFrame(go); else { spin = 0; draw(); } };
      spin = requestAnimationFrame(go);
    };
    lead.querySelectorAll('.orb').forEach((o) => { o.onclick = day; });
    draw(); const t = setInterval(draw, 30000), ro = new ResizeObserver(draw); ro.observe(lead);
    return () => { clearInterval(t); cancelAnimationFrame(spin); ro.disconnect(); };
  }
  /** 무대의 캐릭터를 누르면 뛰면서 말하고, 가만히 두면 번갈아 말을 건다 */
  function stageOn(root, names) {
    const all = [...root.querySelectorAll('.actor')]; let turn = 0, off = null, count = {};
    const talk = (b) => {
      const id = b.dataset.who, list = LINES[id]; count[id] = (count[id] || 0) + 1;
      root.querySelectorAll('.quip').forEach((q) => q.remove());
      const q = document.createElement('span'); q.className = 'quip'; q.textContent = list[count[id] % list.length];
      b.appendChild(q); clearTimeout(off); off = setTimeout(() => q.remove(), 3000);
      b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
      // 화면 밖으로 나가지 않게. 커지는 중이라 보이는 크기 대신 원래 너비로 잰다
      const r = b.getBoundingClientRect(), w = document.documentElement.clientWidth, l = r.left + r.width / 2 - q.offsetWidth / 2;
      q.style.marginLeft = Math.max(8 - l, Math.min(0, w - 8 - q.offsetWidth - l)) + 'px';
    };
    all.forEach((b) => { b.setAttribute('aria-label', names[b.dataset.who] + '에게 말 걸기'); b.onclick = () => { talk(b); Sound.fx('hint'); }; });
    if (calm.matches) return () => clearTimeout(off);
    const t = setInterval(() => { if (!document.hidden && scrollY < 400) talk(all[(turn++ * 3) % all.length]); }, 4200);
    return () => { clearInterval(t); clearTimeout(off); };
  }

  /* ---------- 표지 속 산책 ---------- */
  const PARK = {
    forest: { map: ['.o..#o', '#..W..', '>.o...'], actors: { W: 'wolf' } }, museum: { map: ['o....#', '.#C#.o', '>...o.'], actors: { C: 'cat' } },
    mars: { map: ['..P..o', 'o....#', '>..K..'], actors: { P: 'ppippo', K: 'doldol' } }, sea: { map: ['o..#..', '..o..o', '>.#...'] },
  };
  /** 주인공이 표지의 작은 세계를 마음대로 돌아다닌다. 화면에 보일 때만 움직인다 */
  function walkers(list) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }));
    const all = list.map(({ el, story }) => {
      const spec = PARK[story.id] || story.problems[0].worlds[0], b = new Board(el, story.id, null), o = { el, b };
      o.fresh = () => { o.w = new World(spec, story.words); b.load(o.w, story.title + ' 장면'); };
      o.fresh(); io.observe(el); return o;
    });
    const step = (o) => {
      const w = o.w, n = Math.random(); w.frames = w.frames.slice(-1);
      if (w.object_here()) w.take();
      else if (!Object.keys(w.items).length && n < 0.2) { o.fresh(); return; }
      else if (w.front_is_clear() && n < 0.72) w.move();
      else if (w.left_is_clear() && (n < 0.86 || !w.right_is_clear())) w.turn_left();
      else w.turn_right();
      o.b.running(true); o.b.show(w.frames[w.frames.length - 1], 620);
    };
    if (calm.matches) return () => io.disconnect();
    const t = setInterval(() => { if (!document.hidden) all.forEach((o, i) => { if (seen.has(o.el)) setTimeout(() => { if (o.el.isConnected) step(o); }, i * 170); }); }, 820);
    return () => { clearInterval(t); io.disconnect(); };
  }

  /* ---------- 마우스를 따라 보는 눈 ---------- */
  let mx = 0, my = 0, tick = false;
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY; if (tick || calm.matches || e.pointerType === 'touch') return; tick = true;
    requestAnimationFrame(() => {
      tick = false;
      document.querySelectorAll('.face').forEach((f) => {
        const r = f.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
        const dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * 1.7;
        f.style.setProperty('--lx', (dx / d * k).toFixed(2) + 'px'); f.style.setProperty('--ly', (dy / d * k).toFixed(2) + 'px');
      });
    });
  }, { passive: true });

  /** 별명으로 고른 기본 얼굴 */
  const avatar = () => { const f = Store.face; if (PICK.includes(f)) return f; let h = 0; for (const c of Store.me) h = (h * 31 + c.codePointAt(0)) % 9973; return PICK[h % 12]; }; // 처음 12명으로 고정해, 캐릭터가 늘어도 이미 쓰던 기본 얼굴은 그대로
  /** 윗줄의 길: 푼 문제만큼 내 캐릭터가 앞으로 걸어간다 */
  function trail(el) {
    let done = 0, all = 0;
    const seg = STORIES.map((s) => { const n = s.problems.filter((p, i) => Store.score(s.id + '/' + (i + 1))).length; done += n; all += s.problems.length; return `<i class="t-${s.id}" style="flex:${s.problems.length}"><b style="width:${n / s.problems.length * 100}%"></b></i>`; }).join('');
    if (!el.firstChild) el.innerHTML = '<span class="road"></span><span class="me"></span>';
    el.firstChild.innerHTML = seg; const me = el.lastChild, at = done / all * 100, id = avatar();
    if (me.dataset.id !== id) { me.dataset.id = id; me.innerHTML = face(id); }
    if (me.style.left && me.style.left !== at + '%') { me.classList.add('go'); setTimeout(() => me.classList.remove('go'), 1400); }
    me.style.left = at + '%'; el.title = `${all}문제 가운데 ${done}문제 해결`; el.setAttribute('aria-label', el.title);
  }

  window.Scene = { face, scene, stage, night, stageOn, skyOn, paint, walkers, trail, avatar, SECRET, PICK, GUIDE, HEROES, PAIR };
})();
