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
  const night = () => {
    let s = '';
    const rnd = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    for (let i = 1; i < 60; i++) s += `<circle class="star" style="--d:${-(i * 37 % 50) / 10}s" cx="${Math.round(rnd(i) * 1440)}" cy="${Math.round(rnd(i + 200) * 330)}" r="${1 + (i % 3) * 0.7}"/>`;
    return `<svg class="night" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}<circle cx="1296" cy="92" r="46" fill="#F8E3B0"/><circle cx="1280" cy="80" r="9" fill="#EBCF92"/><circle cx="1308" cy="106" r="6" fill="#EBCF92"/><path d="M0 420Q240 330 520 400T1010 380T1440 350V520H0Z" fill="#143F4A"/><path d="M0 470Q300 410 640 456T1440 430V520H0Z" fill="#0E313B"/></svg>`;
  };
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

  window.Scene = { face, scene, stage, night, stageOn, walkers, trail, avatar, SECRET, PICK, GUIDE, HEROES, PAIR };
})();
