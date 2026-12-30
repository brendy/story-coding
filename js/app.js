/* 화면: 처음(스토리 고르기), 문제 풀기 */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const main = $('#main');
  const LANGS = { blocks: '블록', python: '파이썬', javascript: '자바스크립트', swift: 'Swift' };
  const LANG_FULL = Object.assign({}, LANGS, { blocks: '블록<span class="wide"> (스크래치 방식)</span>' });
  const SPEEDS = [800, 450, 220, 90, 25];
  const EMPTY = { python: '# 여기에 코드를 써 보세요\n', javascript: '// 여기에 코드를 써 보세요\n', swift: '// 여기에 코드를 써 보세요\n' };
  const pid = (s, n) => s.id + '/' + n;
  let speed = 2, leave = null;
  const wordsOf = (s, p) => Object.assign({}, s.words, p.words);
  const face = Scene.face;
  /** 대사 목록. 말하는 사람이 ''이면 해설 */
  const script = (s, list) => list.map(([who, text]) => who ? `<div class="say">${face(who)}<p><b>${esc(s.cast[who])}</b>${esc(text)}</p></div>` : `<p class="nar">${esc(text)}</p>`).join('');

  /* ---------- 처음 화면 ---------- */
  function home() {
    document.title = '코드 픽션';
    const total = STORIES.reduce((a, s) => a + s.problems.length, 0);
    const done = STORIES.reduce((a, s) => a + s.problems.filter((p, i) => Store.score(pid(s, i + 1))).length, 0);
    const names = Object.assign({}, ...STORIES.map((s) => s.cast));
    let go = null; // 아직 안 푼 첫 문제
    STORIES.forEach((s) => s.problems.forEach((p, i) => { if (!go && !Store.score(pid(s, i + 1))) go = [s, i + 1]; }));
    main.className = 'home';
    main.innerHTML = `<section class="lead">${Scene.night()}<div class="lead-in"><div class="pitch"><h1>코드 한 줄이면<br>이야기가 움직여요</h1>
      <p>주인공은 여러분이 쓴 코드대로만 움직여요. 블록, 파이썬, 자바스크립트, Swift 가운데 하나를 골라 이야기를 끝까지 이끌어 주세요.</p>
      <p class="act">${go ? `<a class="btn go" href="#/p/${pid(go[0], go[1])}">${done ? '이어서 하기' : '첫 이야기 시작하기'}</a>` : ''}<span class="progress"><strong>${done}</strong> / ${total} 문제 해결</span></p>
      </div>${Scene.stage()}</div></section>
      <div class="books">${STORIES.map((s, i) => { const n = s.problems.filter((p, k) => Store.score(pid(s, k + 1))).length; return `<section class="book t-${s.id}" aria-labelledby="b-${s.id}">
        <div class="cover">${Scene.scene(s.id)}<div class="mini" data-i="${i}"></div>${Scene.PAIR[s.id] ? face(Scene.PAIR[s.id][0], 'peek l') + face(Scene.PAIR[s.id][1], 'peek r') : ''}</div>
        <div class="book-body"><p class="genre"><span>${esc(s.genre)}</span> ${esc(s.concept)}</p><h2 id="b-${s.id}">${esc(s.title)}</h2><p>${esc(s.intro)}</p>
        <div class="cast">${Object.keys(s.cast).filter((c) => !Scene.SECRET.includes(c)).map((c) => `<span>${face(c)}${esc(s.cast[c])}</span>`).join('')}</div>
        <ol class="chapters">${s.problems.map((p, k) => { const r = Store.score(pid(s, k + 1)); return `<li><a href="#/p/${s.id}/${k + 1}"${r ? ' class="done"' : ''}><span class="no">${r ? '✓' : k + 1}</span><span>${esc(p.title)}</span><span class="pt">${r ? r.score + '점' : ''}</span></a></li>`; }).join('')}</ol>
        ${n === s.problems.length ? '<p class="end">이야기 완성!</p>' : ''}</div>
      </section>`; }).join('')}</div>`;
    const a = Scene.stageOn($('.stage'), names), b = Scene.walkers([...main.querySelectorAll('.mini')].map((el) => ({ el, story: STORIES[el.dataset.i] })));
    leave = () => { a(); b(); };
  }

  /* ---------- 문제 풀기 ---------- */
  function play(story, n) {
    const p = story.problems[n - 1], id = pid(story, n), hidden = p.hidden || [], W = wordsOf(story, p);
    document.title = p.title + ' · 코드 픽션';
    if (['Sk', 'Blocks', 'CodeMirror', 'acorn'].some((k) => !window[k])) { // 외부 도구를 못 불러온 경우
      main.className = 'notice';
      main.innerHTML = face('robot', 'big-face') + '<h1>편집기를 불러오지 못했어요</h1><p class="empty">인터넷 연결을 확인하고 새로고침해 주세요. 학교 망이라면 cdn.jsdelivr.net과 cdnjs.cloudflare.com 접속이 막혀 있을 수 있으니 선생님께 알려 주세요.</p>';
      return;
    }
    main.className = 'play t-' + story.id;
    main.innerHTML = `
      <header class="banner"><div class="tiles">${Scene.scene(story.id) + Scene.scene(story.id)}</div><div class="banner-in"><p class="where"><a href="#/">이야기</a> ${esc(story.title)}</p><h1>${n}. ${esc(p.title)}</h1>
      <nav class="steps" aria-label="${esc(story.title)} 문제 목록">${story.problems.map((q, i) => `<a href="#/p/${story.id}/${i + 1}" title="${esc(q.title)}"${i + 1 === n ? ' aria-current="page"' : ''} class="${Store.score(pid(story, i + 1)) ? 'done' : ''}">${i + 1 === n ? face(Scene.HEROES[story.id] || 'sori') : ''}<span>${i + 1}</span></a>`).join('')}</nav></div>
      <div class="banner-cast">${(Scene.PAIR[story.id] || []).map((c) => face(c)).join('')}</div></header>
      <div class="cols"><section class="left">
        <details class="scene" open><summary>이야기</summary><p class="nar">${esc(p.story)}</p>${script(story, p.talk)}</details>
        <p class="task"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 22V3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path class="flag" d="M6 4C10 1 14 7 20 4V13C14 16 10 10 6 13Z" fill="currentColor"/></svg><span><b>할 일</b> ${esc(p.task)}</span></p>
        <div class="boardbar"><div class="worlds" role="group" aria-label="세계 고르기"></div><span class="bag" aria-live="polite"></span></div>
        <div class="board"></div>
        <ul class="goals"></ul><div class="result" aria-live="polite"></div>
      </section>
      <section class="right">
        <div class="tabs" role="tablist" aria-label="프로그래밍 언어">${Object.keys(LANGS).map((l) => `<button role="tab" data-l="${l}">${LANG_FULL[l]}</button>`).join('')}</div>
        <div class="runbar"><button class="run">▶ 실행</button><button class="step">한 단계</button><button class="reset">처음으로</button>
          <label class="speed">빠르기 <input type="range" min="0" max="4" value="${speed}"></label></div>
        <div class="editbar" role="toolbar" aria-label="편집"></div>
        <div class="editor"></div>
        <details class="pyview" hidden><summary>파이썬 코드로 보기</summary><pre></pre></details>
        <details class="card cmds" open><summary>쓸 수 있는 명령</summary><p class="small">누르면 코드에 들어가고 다음 줄로 넘어가요. ‘~나요?’로 끝나는 명령은 커서 자리에 들어가요.</p><ul></ul></details>
        <details class="card lesson" open><summary>배울 내용: ${LESSONS[p.lesson].title}</summary><p>${LESSONS[p.lesson].text}</p><div class="ex"></div></details>
        <div class="card hints">${face(Scene.GUIDE[story.id] || 'granny')}<div><h2>막힐 때는 물어보세요</h2><ol></ol><button class="quiet hint"></button></div></div>
      </section></div>`;

    const board = new Board($('.board'), story.id, p.art);
    Sound.music(p.music || null);
    let lang = Store.lang, cm = null, wi = 0, res = null, fi = 0, timer = null, mark = null, base = null;

    const stop = () => { board.running(false); clearTimeout(timer); timer = null; $('.run').textContent = '▶ 실행'; };
    const unmark = () => { if (cm && mark !== null) cm.removeLineClass(mark, 'background', 'cm-now'); mark = null; if (Blocks.ws) Blocks.ws.highlightBlock(null); };
    const highlight = (loc, bad) => {
      unmark();
      if (loc == null) return;
      if (lang === 'blocks') { if (Blocks.ws) Blocks.ws.highlightBlock(String(loc)); return; }
      const l = loc - 1; if (l < 0 || l >= cm.lineCount()) return;
      mark = cm.addLineClass(l, 'background', bad ? 'cm-now cm-bad' : 'cm-now'); cm.scrollIntoView({ line: l, ch: 0 }, 60);
    };
    const goals = (checks, final) => { $('.goals').innerHTML = checks.map((c) => `<li class="${final ? (c.ok ? 'ok' : 'no') : ''}">${esc(c.text)}</li>`).join(''); };
    const bag = (f) => { $('.bag').textContent = f.carry ? `가진 ${W.item}: ${f.carry}` : ''; };

    function worlds() {
      $('.worlds').innerHTML = p.worlds.length < 2 ? '' : '<span>모든 세계에서 성공해야 해요</span>' + p.worlds.map((w, i) => `<button data-w="${i}" aria-pressed="${i === wi}" class="${res ? (res.runs[i].ok ? 'ok' : 'no') : ''}">세계 ${i + 1}</button>`).join('');
      $('.worlds').querySelectorAll('button').forEach((b) => { b.onclick = () => { stop(); wi = +b.dataset.w; fi = 0; unmark(); load(); if (res) { fi = 0; next(true); } }; });
    }
    function load() {
      base = new World(p.worlds[wi], W);
      board.load(base, `${p.title}. 가로 ${base.info.cols}칸, 세로 ${base.info.rows}칸`);
      goals(base.checks(), false); bag(base.frames[0]); worlds();
    }
    /** 코드가 바뀌면 이전 결과를 버린다 */
    function clear() { stop(); if (res || fi) { res = null; fi = 0; unmark(); load(); } $('.result').innerHTML = ''; }

    function compute() {
      let code, lines;
      if (lang === 'blocks') { code = Blocks.js(); lines = Runners.countLines('python', Blocks.python()); } else { code = cm.getValue(); lines = Runners.countLines(lang, code); }
      if (!lines) { $('.result').innerHTML = `<div class="msg">${lang === 'blocks' ? '‘시작하면’ 아래에 붙은 블록이 없어요. ‘동작’에서 블록을 꺼내 붙여 보세요.' : '아직 명령이 없어요. 앞으로 가는 명령부터 써 보세요.'}</div>`; return false; }
      res = Runners.grade(lang, code, lines, p, story.words, Store.hints(id));
      res.first = !Store.score(id);
      if (res.solved) res.best = Store.addScore(id, { score: res.score, lines, lang });
      wi = Math.max(0, res.runs.findIndex((r) => !r.ok)); fi = 0;
      $('.result').innerHTML = ''; load(); $('.scene').open = false;
      $('.board').scrollIntoView({ block: 'nearest' }); // 좁은 화면에서도 움직임이 보이게
      return true;
    }
    function show(ms) {
      const f = res.runs[wi].world.frames[fi], b = res.runs[wi].world.frames[fi - 1];
      if (b) {
        if (f.x !== b.x || f.y !== b.y) Sound.fx('step', story.id); else if (f.d !== b.d) Sound.fx('turn');
        if (f.carry > b.carry) Sound.fx('take'); else if (f.carry < b.carry) Sound.fx('put');
        if (f.reports > b.reports) Sound.fx('report');
      }
      board.show(f, ms); bag(f); highlight(f.loc);
    }
    function next(auto) {
      const fr = res.runs[wi].world.frames;
      if (fi >= fr.length - 1) { finish(); return; }
      const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SPEEDS[speed];
      fi++; show(ms);
      if (auto) { board.running(true); $('.run').textContent = '■ 멈춤'; timer = setTimeout(() => next(true), SPEEDS[speed]); }
    }
    function finish() {
      stop();
      const r = res.runs[wi], out = r.world.output;
      goals(r.checks, true); unmark();
      Sound.fx(res.solved ? 'win' : r.error ? 'bump' : r.ok ? 'take' : 'lose');
      if (r.error) highlight(r.error.loc, true);
      board.end(res.solved ? 'win' : r.error ? (r.world.bumped ? 'bump' : 'lose') : r.ok ? 'ok' : 'lose');
      const printed = out.length ? `<pre class="out" aria-label="출력">${esc(out.slice(0, 50).join('\n'))}</pre>` : '';
      if (res.solved) {
        const last = n === story.problems.length, si = STORIES.indexOf(story), nx = !last ? `#/p/${story.id}/${n + 1}` : STORIES[si + 1] ? `#/p/${STORIES[si + 1].id}/1` : '#/';
        $('.result').innerHTML = `<section class="after"><h2>${last ? '마지막 장면' : '다음 장면'}</h2>${script(story, p.after)}${last ? '<p class="end">끝</p>' : ''}</section><div class="msg win">${face(Scene.HEROES[story.id] || 'sori', 'cheer')}<p class="big"><b>${res.score}</b>점 ${res.best && !res.first ? '<span>최고 기록!</span>' : ''}</p>
          <dl><dt>목표 달성</dt><dd>${res.parts.goal} / 70</dd><dt>간결한 코드 (${res.lines}줄, 기준 ${p.par}줄)</dt><dd>${res.parts.short} / 20</dd><dt>힌트 아끼기</dt><dd>${res.parts.hint} / 10</dd></dl>
          ${Store.me === Store.GUEST ? '<p>이 기기를 여러 명이 쓴다면 별명을 정해 기록을 나눠 보세요. <button class="link name2">별명 정하기</button></p>' : ''}
          <p class="act"><a class="btn" href="${nx}">${!last ? '다음 문제' : STORIES[si + 1] ? '다음 이야기' : '처음으로'}</a></p></div>${printed}`;
        if ($('.name2')) $('.name2').onclick = askName;
        main.querySelectorAll('.steps a')[n - 1].classList.add('done'); Scene.trail($('#trail'));
      } else {
        const okN = res.runs.filter((x) => x.ok).length, many = p.worlds.length > 1;
        const why = r.error ? esc(r.error.message) + (r.error.loc != null && lang !== 'blocks' ? ` <span class="ln">${r.error.loc}번째 줄</span>` : '')
          : r.ok ? '이 세계에서는 성공했어요. 다른 세계도 확인해 보세요.' : '코드는 끝까지 실행했지만 아직 이루지 못한 목표가 있어요. 위의 목표를 확인해 보세요.';
        $('.result').innerHTML = `<div class="msg lose">${face(Scene.GUIDE[story.id] || 'granny')}<div><p><b>${many ? `세계 ${wi + 1}: ` : ''}${why}</b></p>${many ? `<p>${p.worlds.length}개 가운데 ${okN}개 세계에서 성공했어요.</p>` : ''}</div></div>${printed}`;
      }
      const now = res; // 마지막 움직임을 보여 준 다음 결과로 내려간다
      setTimeout(() => { if (res === now && $('.result')) $('.result').scrollIntoView({ block: 'nearest' }); }, 900);
    }

    $('.run').onclick = () => { if (timer) { stop(); return; } if (res && fi && fi < res.runs[wi].world.frames.length - 1) { next(true); return; } unmark(); if (compute()) next(true); };
    $('.step').onclick = () => { stop(); if (!res || fi >= res.runs[wi].world.frames.length - 1) { if (!compute()) return; } next(false); };
    $('.reset').onclick = () => { stop(); res = null; fi = 0; unmark(); $('.result').innerHTML = ''; load(); };
    $('.speed input').oninput = (e) => { speed = +e.target.value; };

    /* 편집 버튼 */
    const EDITS = [['undo', '↶ 취소', '방금 한 일 되돌리기'], ['redo', '↷ 다시', '취소한 일 다시 하기'], ['line', '줄 지우기', '커서가 있는 줄 지우기'],
      ['indent', '들여쓰기 →', '한 단계 안으로 넣기'], ['outdent', '← 내어쓰기', '한 단계 밖으로 빼기'], ['all', '모두 지우기', '전부 지우기. 취소로 되돌릴 수 있어요']];
    function editState() {
      const c = cm ? { undo: cm.historySize().undo > 0, redo: cm.historySize().redo > 0, all: !!cm.getValue(), line: !!cm.getValue(), indent: true, outdent: true } : Blocks.can();
      main.querySelectorAll('.editbar button').forEach((b) => { b.disabled = !c[b.dataset.e]; });
    }
    function edit(k) {
      if (!cm) {
        if (k === 'undo' || k === 'redo') Blocks.ws.undo(k === 'redo'); else if (k === 'line') Blocks.removeSelected(); else Blocks.removeAll();
        return;
      }
      if (k === 'all') cm.setSelection({ line: 0, ch: 0 }, { line: cm.lineCount(), ch: 0 }), cm.replaceSelection('');
      else cm.execCommand({ undo: 'undo', redo: 'redo', line: 'deleteLine', indent: 'indentMore', outdent: 'indentLess' }[k]);
      cm.focus();
    }
    function editbar() {
      const bl = lang === 'blocks';
      $('.editbar').innerHTML = EDITS.filter((x) => !bl || !/dent/.test(x[0])).map(([k, t, tip]) => `<button data-e="${k}" title="${bl && k === 'line' ? '노란 테두리로 고른 블록 지우기' : tip}">${bl && k === 'line' ? '고른 블록 지우기' : t}</button>`).join('');
      main.querySelectorAll('.editbar button').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => edit(b.dataset.e); });
      editState();
    }

    /* 명령을 다 쓰면 다음 줄로 넘어가기 */
    let auto = null; // 자동으로 넘어온 자리. 바로 이어 누른 Enter는 한 번 무시한다
    const SENSE = ['front_is_clear', 'left_is_clear', 'right_is_clear', 'object_here', 'has_item', 'at_goal', 'scan'];
    const newline = () => { cm.execCommand('newlineAndIndent'); auto = { at: cm.getCursor(), gen: cm.changeGeneration() }; };
    /** 이 줄이 완성된 명령 하나인가? 예: move(), report(count) */
    function complete() {
      const c = cm.getCursor(), t = cm.getLine(c.line);
      if (t.slice(c.ch).trim()) return false;
      const m = /^\s*([\p{L}_][\p{L}\p{N}_]*)(\(.*\))(;?)$/u.exec(t.slice(0, c.ch));
      if (!m || (lang === 'javascript') !== !!m[3]) return false;
      if (['if', 'while', 'for', 'elif', 'switch', 'return', 'not', 'repeat'].includes(m[1]) || SENSE.some((s) => name(s) === m[1])) return false;
      let d = 0; const s = m[2].replace(/"[^"]*"|'[^']*'/g, '');
      for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && --d === 0 && i < s.length - 1) return false; }
      return d === 0;
    }
    const typed = (ch) => () => {
      const c = cm.getCursor();
      if (ch === ')' && !cm.somethingSelected() && cm.getLine(c.line)[c.ch] === ')') cm.setCursor(c.line, c.ch + 1); // 자동으로 닫힌 괄호를 지나간다
      else cm.replaceSelection(ch, 'end', '+input');
      if (complete()) newline();
    };
    const KEYS = {
      "')'": typed(')'), "';'": typed(';'),
      Enter: () => { const a = auto, c = cm.getCursor(); auto = null; return a && a.at.line === c.line && a.at.ch === c.ch && cm.isClean(a.gen) ? undefined : CodeMirror.Pass; },
    };
    /** 명령 목록에서 고른 명령 넣기 */
    function insert(cmd) {
      cm.operation(() => {
        if (SENSE.includes(cmd)) { cm.replaceSelection(name(cmd) + '()'); return; } // 조건에 넣는 명령은 제자리에
        const c = cm.getCursor('to'); cm.setCursor(c.line, cm.getLine(c.line).length);
        if (cm.getLine(c.line).trim()) cm.execCommand('newlineAndIndent');
        cm.replaceSelection(name(cmd) + '()' + (lang === 'javascript' ? ';' : ''));
        if (cmd === 'report' || cmd === 'say') { const e = cm.getCursor(); cm.setCursor(e.line, e.ch - (lang === 'javascript' ? 2 : 1)); } // 괄호 안에 값을 쓰도록
        else newline();
      });
      cm.scrollIntoView(null); cm.focus();
    }

    /* 편집기 */
    const name = (c) => lang === 'python' ? c : World.camel(c);
    function editor() {
      stop(); unmark(); Blocks.unmount(); cm = null; res = null; fi = 0; $('.result').innerHTML = '';
      const box = $('.editor'); box.innerHTML = ''; box.classList.toggle('is-blocks', lang === 'blocks');
      main.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.l === lang));
      const saved = Store.draft(id, lang);
      $('.pyview').hidden = lang !== 'blocks'; $('.cmds').hidden = lang === 'blocks';
      const L = LESSONS[p.lesson];
      $('.ex').innerHTML = lang === 'blocks' ? `<p>${L.blocks}</p>` : `<pre>${esc(L[lang])}</pre>`;
      if (lang === 'blocks') {
        const view = () => { $('.pyview pre').textContent = Blocks.python(); };
        Blocks.mount(box, story.level, hidden, saved, (changed) => { if (changed) { Store.setDraft(id, 'blocks', Blocks.save()); clear(); view(); } editState(); }); view();
      } else {
        cm = CodeMirror(box, { value: saved == null ? EMPTY[lang] : saved, mode: lang, lineNumbers: true, indentUnit: lang === 'javascript' ? 2 : 4, matchBrackets: true, autoCloseBrackets: true, viewportMargin: Infinity,
          extraKeys: { Tab: (c) => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(c.getOption('indentUnit'))), 'Shift-Tab': (c) => c.indentSelection('subtract'), 'Cmd-Enter': () => $('.run').click(), 'Ctrl-Enter': () => $('.run').click(), Esc: () => $('.run').focus() } });
        cm.getInputField().setAttribute('aria-label', LANGS[lang] + ' 코드 편집기. Esc를 누르면 편집기에서 나갑니다.');
        cm.addKeyMap(KEYS); cm.setCursor(cm.lineCount(), 0);
        // 휴대폰 키보드처럼 키 누름 없이 글자만 들어오는 경우
        cm.on('inputRead', (_, ch) => { if (ch.origin === '+input' && /[);]$/.test(ch.text[ch.text.length - 1]) && complete()) newline(); });
        cm.on('change', () => { editState(); Store.setDraft(id, lang, cm.getValue()); clear(); });
        const lv = (c) => c[2] <= story.level && !hidden.includes(c[0]);
        $('.cmds ul').innerHTML = COMMANDS.filter(lv).map((c) => `<li><button data-c="${c[0]}"><code>${name(c[0])}()</code></button> ${c[1]}</li>`).join('');
        $('.cmds ul').querySelectorAll('button').forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => insert(b.dataset.c); });
      }
      load(); editbar();
    }
    main.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => { if (b.dataset.l !== lang) { lang = Store.lang = b.dataset.l; editor(); } }; });

    function hints() {
      const used = Math.min(Store.hints(id), p.hints.length);
      $('.hints ol').innerHTML = p.hints.slice(0, used).map((h) => `<li>${esc(h)}</li>`).join('');
      const b = $('.hint'); b.hidden = used >= p.hints.length;
      b.textContent = used < 2 ? `힌트 ${used + 1} 보기 (5점 줄어요)` : `힌트 ${used + 1} 보기 (점수는 그대로예요)`;
      b.onclick = () => { Store.useHint(id); Sound.fx('hint'); hints(); };
    }
    hints(); editor();
    leave = () => { stop(); Blocks.unmount(); };
  }

  /* ---------- 소리 ---------- */
  const snd = $('#sound-dlg'), S = Store.sound;
  const showSound = () => {
    const off = !S.fxOn && !S.musicOn;
    $('#sound-btn .lbl').textContent = off ? '소리 꺼짐' : '소리'; $('#sound-btn').classList.toggle('off', off);
    ['fx', 'music'].forEach((k) => { $(`#${k}-on`).checked = S[k + 'On']; $(`#${k}-vol`).value = S[k + 'Vol']; $(`#${k}-vol`).disabled = !S[k + 'On']; $(`#${k}-num`).textContent = S[k + 'Vol'] + '%'; });
  };
  ['fx', 'music'].forEach((k) => {
    $(`#${k}-on`).onchange = (e) => { S[k + 'On'] = e.target.checked; Store.saveSound(); showSound(); Sound.apply(); if (k === 'fx') Sound.fx('take'); };
    $(`#${k}-vol`).oninput = (e) => { S[k + 'Vol'] = +e.target.value; showSound(); Sound.apply(); };
    $(`#${k}-vol`).onchange = () => { Store.saveSound(); if (k === 'fx') Sound.fx('take'); };
  });
  setInterval(() => { const on = Sound.playing && S.musicOn; $('#sound-btn').classList.toggle('on', on); snd.classList.toggle('on', on); }, 500); // 음악이 나오면 막대가 춤춘다
  $('.band').innerHTML = ['cat', 'robot', 'octo'].map((c) => face(c)).join('');
  $('#sound-btn').onclick = () => snd.showModal();
  $('#sound-close').onclick = () => snd.close();
  snd.onclick = (e) => { if (e.target === snd) snd.close(); };

  /* ---------- 별명 ---------- */
  const dlg = $('#name-dlg');
  function askName() {
    $('#name-in').value = Store.me === Store.GUEST ? '' : Store.me;
    const now = Scene.avatar();
    $('#faces').innerHTML = Scene.PICK.map((c) => `<label title="${esc(names[c])}"><input type="radio" name="face" value="${c}" aria-label="${esc(names[c])}"${c === now ? ' checked' : ''}>${face(c)}</label>`).join('');
    dlg.showModal();
  }
  const names = Object.assign({}, ...STORIES.map((s) => s.cast));
  function showName() { $('#name-btn').innerHTML = face(Scene.avatar()) + `<span class="lbl">${Store.me === Store.GUEST ? '별명 정하기' : esc(Store.me)}</span>`; Scene.trail($('#trail')); }
  $('#name-btn').onclick = askName;
  $('#wipe').onclick = () => {
    if (!confirm('이 기기에 저장된 모든 별명의 점수와 힌트 기록을 지울까요? 되돌릴 수 없어요.')) return;
    Store.clearScores(); dlg.close(); showName(); route();
  };
  $('#name-cancel').onclick = () => dlg.close();
  $('#name-form').onsubmit = (e) => {
    e.preventDefault();
    if (!Store.rename($('#name-in').value)) { $('#name-err').textContent = '글자나 숫자를 한 글자 이상 써 주세요.'; return; }
    const pick = $('#faces input:checked'); if (pick) Store.face = pick.value;
    $('#name-err').textContent = ''; dlg.close(); showName(); route();
  };

  function route() {
    if (leave) { leave(); leave = null; }
    const h = decodeURIComponent(location.hash).split('/').slice(1);
    const s = STORIES.find((x) => x.id === h[1]), n = +h[2];
    const ok = s && s.problems[n - 1];
    if (h[0] === 'p' && ok) play(s, n); else { Sound.music(null); home(); }
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  showSound(); showName(); route();
})();
