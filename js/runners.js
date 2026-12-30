/* 언어별 실행기. run(lang, code, world) → { error } (world.frames에 과정이 남는다)
 * countLines(lang, code) → 점수 계산에 쓰는 명령 줄 수 */
(function () {
  'use strict';
  const { API, camel } = World;

  /* ---------- 자바스크립트 ---------- */
  function instrument(code) {
    let ast;
    try {
      ast = acorn.parse(code, { ecmaVersion: 2020, locations: true, allowReturnOutsideFunction: false });
    } catch (e) {
      throw new StudentError('문법이 맞지 않아요. 괄호, 따옴표, 철자를 확인해 보세요.', e.loc ? e.loc.line : null);
    }
    const ins = []; let count = 0, seq = 0;
    const put = (pos, text) => ins.push({ pos, text, seq: seq++ });
    const line = (n) => n.loc.start.line;
    const LOOPS = ['WhileStatement', 'DoWhileStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement'];

    function list(nodes) {
      nodes.forEach((s) => {
        if (s.type !== 'EmptyStatement' && s.type !== 'BlockStatement') count++;
        if (s.type !== 'FunctionDeclaration') put(s.start, `;__t(${line(s)});`);
        walk(s);
      });
    }
    function body(s, loopLine) { // 중괄호가 없는 한 줄 몸통도 감싼다
      const pre = loopLine ? `__t(${loopLine});` : '';
      if (s.type === 'BlockStatement') { if (pre) put(s.start + 1, pre); list(s.body); return; }
      if (s.type !== 'EmptyStatement') count++;
      put(s.start, `{${pre}__t(${line(s)});`); walk(s); put(s.end, '}');
    }
    function walk(n) {
      if (!n || typeof n.type !== 'string') return;
      if (n.type === 'BlockStatement') { list(n.body); return; }
      for (const k of Object.keys(n)) {
        const v = n[k];
        if (k === 'loc' || !v || typeof v !== 'object') continue;
        if (n.type === 'SwitchCase' && k === 'consequent') { list(v); continue; }
        if (LOOPS.includes(n.type) && k === 'body') { body(v, line(n)); continue; }
        if (n.type === 'IfStatement' && (k === 'consequent' || k === 'alternate')) { body(v); continue; }
        if (Array.isArray(v)) v.forEach(walk); else walk(v);
      }
    }
    list(ast.body);
    ins.sort((a, b) => a.pos - b.pos || a.seq - b.seq);
    let out = '', at = 0;
    ins.forEach((i) => { out += code.slice(at, i.pos) + i.text; at = i.pos; });
    return { js: out + code.slice(at), count };
  }

  const BLOCKED = ['window', 'document', 'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest', 'globalThis', 'self', 'parent', 'top',
    'setTimeout', 'setInterval', 'alert', 'prompt', 'location', 'indexedDB', 'WebSocket'];

  function execute(js, names, world) {
    const all = Object.assign({}, names, { __t: (l) => world.tick(l) });
    BLOCKED.forEach((n) => { if (!(n in all)) all[n] = undefined; });
    new Function(...Object.keys(all), '{' + js + '\n}')(...Object.values(all));
  }
  function api(world, both) {
    const o = {};
    API.forEach((n) => {
      const f = (...a) => world[n](...a);
      o[camel(n)] = f; if (both) o[n] = f;
    });
    return o;
  }
  function explainJS(e) {
    let m;
    if ((m = /^(.+) is not defined/.exec(e.message)) || (m = /variable: (.+)$/.exec(e.message))) return `‘${m[1]}’이라는 이름을 몰라요. 철자와 대문자, 소문자를 확인해 보세요.`;
    if ((m = /^(.+) is not a function/.exec(e.message))) return `‘${m[1]}’은(는) 부를 수 있는 함수가 아니에요.`;
    if (/constant/.test(e.message)) return 'const로 만든 값은 바꿀 수 없어요. let으로 만들어 주세요.';
    if (e instanceof RangeError) return '함수가 자기 자신을 끝없이 부르고 있어요.';
    if (e instanceof SyntaxError) return '문법이 맞지 않아요: ' + e.message;
    return '실행하다가 문제가 생겼어요: ' + e.message;
  }

  /* ---------- 파이썬 ---------- */
  /** 논리적인 줄(문장)마다 시작 위치를 찾는다. 괄호나 따옴표 안의 줄바꿈은 건너뛴다. */
  function pyStatements(code) {
    const st = []; let depth = 0, fresh = true, line = 1, i = 0;
    while (i < code.length) {
      const c = code[i];
      if (c === '\n') { line++; i++; if (!depth) fresh = true; continue; }
      if (c === '#') { while (i < code.length && code[i] !== '\n') i++; continue; }
      if (c === '\\' && code[i + 1] === '\n') { line++; i += 2; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (fresh) { st.push({ pos: i, line, word: (/^[\p{L}_]+/u.exec(code.slice(i, i + 40)) || [''])[0], extra: 0 }); fresh = false; }
      if (c === '"' || c === "'") {
        const q = code.startsWith(c + c + c, i) ? c + c + c : c; i += q.length;
        while (i < code.length && !code.startsWith(q, i)) {
          if (code[i] === '\n') { if (q.length === 1) break; line++; }
          i += code[i] === '\\' ? 2 : 1;
        }
        if (code[i] !== '\n') i += q.length;
        continue;
      }
      if ('([{'.includes(c)) depth++;
      if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
      if (c === ';' && /^[^\S\n]*[^\s#]/.test(code.slice(i + 1))) st[st.length - 1].extra++;
      i++;
    }
    return st;
  }
  const PY_SKIP = ['else', 'try', 'finally', 'global', 'import', 'from'];
  function instrumentPy(code) {
    let out = '', at = 0;
    pyStatements(code).forEach((s) => {
      let pos = s.pos, text;
      if (['if', 'while', 'elif'].includes(s.word)) { pos += s.word.length; text = ` __t(${s.line}) and `; } else if (['else', 'try', 'finally', 'for', 'def', 'class', 'with', 'except'].includes(s.word) || code[pos] === '@') return;
      else text = `__t(${s.line});`;
      out += code.slice(at, pos) + text; at = pos;
    });
    return out + code.slice(at);
  }
  /** Skulpt는 한글 이름을 모르므로 영문 기호로 바꿔 실행한다 (개수 → _uac1c__uc218_) */
  const ascii = (t) => t.replace(/[\p{L}_][\p{L}\p{N}_]*/gu, (w) => w.replace(/[^\x00-\x7f]/g, (c) => `_u${c.charCodeAt(0).toString(16)}_`));
  const hangul = (t) => t.replace(/_u([0-9a-f]{2,4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  function asciiNames(code) {
    return code.replace(/#[^\n]*|(?<![\p{L}\p{N}_])([rbfuRBFU]{0,2})("{3}[\s\S]*?"{3}|'{3}[\s\S]*?'{3}|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|[\p{L}_][\p{L}\p{N}_]*/gu, (m, pre, str) => {
      if (m[0] === '#') return m;
      if (str) return /f/i.test(pre) ? m.replace(/\{\{|\{[^{}]*\}/g, ascii) : m;
      return ascii(m);
    });
  }
  function explainPy(e) {
    const type = e.tp$name || '', msg = hangul('' + (e.args && e.args.v && e.args.v[0] ? e.args.v[0].v : e.message || e));
    const tb = e.traceback && e.traceback.length ? e.traceback[e.traceback.length - 1] : null;
    let loc = tb ? tb.lineno : null, m, text;
    if (type === 'NameError' && (m = /name '(.+?)'/.exec(msg))) text = `‘${m[1]}’이라는 이름을 몰라요. 철자를 확인하거나, 먼저 만들었는지 보세요.`;
    else if (type === 'UnboundLocalError') text = '함수 안에서 바깥 변수를 바꾸려면 함수 첫 줄에 global 변수이름 을 써 주세요.';
    else if (type === 'IndentationError') text = '들여쓰기가 맞지 않아요. 콜론(:) 다음 줄은 네 칸 들여 쓰세요.';
    else if (type === 'SyntaxError') text = '문법이 맞지 않아요. 괄호, 콜론(:), 들여쓰기를 확인해 보세요.';
    else if (type === 'TimeLimitError') text = '반복이 끝나지 않아요. 멈추는 조건을 확인해 보세요.';
    else if (type === 'ZeroDivisionError') text = '0으로 나눌 수 없어요.';
    else if (type === 'TypeError') text = '자료의 종류나 괄호 안에 넣은 값의 개수가 맞지 않아요: ' + msg;
    else if (type === 'IndexError') text = '리스트에 없는 자리를 꺼내려고 했어요.';
    else if (type === 'RecursionError' || /call stack/.test(msg)) text = '함수가 자기 자신을 끝없이 부르고 있어요.';
    else text = '실행하다가 문제가 생겼어요: ' + (type ? type + ' ' : '') + msg;
    return { text, loc };
  }
  function runPython(code, world, hidden) {
    const saved = {};
    const set = (n, f) => { saved[n] = Sk.builtins[n]; Sk.builtins[n] = new Sk.builtin.func(f); };
    const js = (v) => v === undefined ? undefined : Sk.ffi.remapToJs(v);
    API.forEach((n) => {
      if (hidden.includes(n)) return;
      const arity = n === 'report' || n === 'say' ? 1 : 0;
      set(n, function () {
        if (arguments.length !== arity) throw new Sk.builtin.TypeError(arity ? `${n}() 괄호 안에는 값 하나가 필요해요` : `${n}() 괄호 안은 비워 두세요`);
        const r = world[n](js(arguments[0]));
        return r === undefined ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(r);
      });
    });
    set('__t', (l) => { world.tick(js(l)); return Sk.builtin.bool.true$; });
    let buf = '';
    Sk.configure({
      output: (t) => { buf += t; const a = buf.split('\n'); buf = a.pop(); a.forEach((x) => world.print(x)); },
      read: (f) => { if (!Sk.builtinFiles || Sk.builtinFiles.files[f] === undefined) throw new Error('없는 모듈: ' + f); return Sk.builtinFiles.files[f]; },
      __future__: Sk.python3, execLimit: 4000,
    });
    Sk.execStart = Date.now();
    try {
      Sk.importMainWithBody('main', false, asciiNames(instrumentPy(code.replace(/\t/g, '    '))) + '\n', false);
    } finally {
      Object.keys(saved).forEach((n) => { if (saved[n] === undefined) delete Sk.builtins[n]; else Sk.builtins[n] = saved[n]; });
      if (buf) world.print(buf);
    }
  }

  /* ---------- 공통 ---------- */
  /** hidden: 이 문제에서 쓸 수 없는 명령 (예: turn_right를 직접 만드는 문제) */
  function run(lang, code, world, hidden) {
    hidden = hidden || [];
    try {
      if (lang === 'python') runPython(code, world, hidden);
      else {
        const names = api(world, lang !== 'swift');
        hidden.forEach((n) => { delete names[n]; delete names[camel(n)]; });
        if (lang === 'swift') {
          const sw = {};
          Object.keys(names).forEach((n) => { sw['$' + n] = names[n]; });
          const js = Swift.transpile(code, Object.keys(names)).js;
          execute(js, Object.assign(sw, Swift.runtime, { __lib: Swift.lib(world) }), world);
        } else {
          names.print = (...a) => world.print(a.join(' '));
          names.console = { log: names.print };
          execute(lang === 'blocks' ? code : instrument(code).js, names, world);
        }
      }
    } catch (e) {
      if (world.failed) return { error: world.failed };
      if (e instanceof StudentError) return { error: e };
      if (lang === 'python') { const x = explainPy(e); return { error: new StudentError(x.text, x.loc) }; }
      return { error: new StudentError(explainJS(e), world.loc) };
    }
    return { error: world.failed };
  }

  function countLines(lang, code) {
    try {
      if (lang === 'python') return pyStatements(code).reduce((n, s) => n + (PY_SKIP.includes(s.word) ? 0 : 1) + s.extra, 0);
      if (lang === 'swift') return Swift.transpile(code, API.map(camel)).count;
      return instrument(code).count;
    } catch (e) { return Infinity; }
  }

  /** 여러 세계에서 모두 실행하고 채점한다. */
  function grade(lang, code, lines, problem, storyWords, hintsUsed) {
    const words = Object.assign({}, storyWords, problem.words);
    const runs = problem.worlds.map((spec) => {
      const world = new World(spec, words);
      const { error } = run(lang, code, world, problem.hidden);
      const checks = world.checks();
      return { world, error, checks, ok: !error && checks.every((c) => c.ok) };
    });
    const solved = runs.every((r) => r.ok);
    const over = Math.max(0, lines - problem.par);
    const parts = { goal: solved ? 70 : 0, short: solved ? Math.max(0, 20 - over * 2) : 0, hint: solved ? Math.max(0, 10 - hintsUsed * 5) : 0 };
    return { runs, solved, lines, parts, score: parts.goal + parts.short + parts.hint };
  }

  window.Runners = { run, countLines, grade };
})();
