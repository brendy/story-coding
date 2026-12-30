/* 학습용 Swift 실행기: Swift의 기본 문법을 자바스크립트로 옮긴다.
 * 지원: let/var, func, if/else, while, repeat-while, for-in(범위, 배열, stride), break, continue, return,
 *       정수·실수·문자열·참거짓·배열, 문자열 끼워 넣기 \( ), 삼항 연산자
 * 지원하지 않는 문법은 무엇인지 알려 주는 오류를 낸다. */
(function () {
  'use strict';
  const TYPES = new Set(['Int', 'Double', 'Float', 'String', 'Bool', 'Void', 'Character']);
  const NOPE = new Set(['class', 'struct', 'enum', 'switch', 'guard', 'protocol', 'extension', 'do', 'try', 'throw', 'defer', 'async', 'await', 'case']);
  const KEY = new Set(['let', 'var', 'func', 'if', 'else', 'while', 'repeat', 'for', 'in', 'break', 'continue', 'return', 'true', 'false', 'nil', 'import', ...NOPE]);
  const OPS = ['..<', '...', '->', '==', '!=', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%=',
    '+', '-', '*', '/', '%', '<', '>', '=', '!', '(', ')', '{', '}', '[', ']', ',', ':', '.', '?', ';'];

  const err = (msg, line) => { throw new StudentError(msg, line); };

  function tokenize(src, line) {
    const out = [];
    let i = 0, nl = true;
    line = line || 1;
    const add = (type, v, extra) => { out.push(Object.assign({ type, v, line, nl }, extra)); nl = false; };
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { line++; nl = true; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) {
        const e = src.indexOf('*/', i + 2);
        if (e < 0) err('/* 로 시작한 설명을 */ 로 닫아 주세요.', line);
        line += src.slice(i, e).split('\n').length - 1; i = e + 2; continue;
      }
      let m = /^\d[\d_]*(\.\d+)?/.exec(src.slice(i, i + 40));
      if (m) { add('num', m[0].replace(/_/g, '')); i += m[0].length; continue; }
      m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(src.slice(i, i + 80));
      if (m) { add(KEY.has(m[0]) ? 'key' : 'id', m[0]); i += m[0].length; continue; }
      if (c === '"') {
        const parts = []; let s = ''; i++;
        for (;;) {
          if (i >= src.length || src[i] === '\n') err('글자를 큰따옴표(")로 닫아 주세요.', line);
          if (src[i] === '"') { i++; break; }
          if (src[i] === '\\') {
            const n = src[i + 1];
            if (n === '(') {
              let d = 1, j = i + 2;
              while (j < src.length && d) { if (src[j] === '(') d++; if (src[j] === ')') d--; if (src[j] === '\n') break; j++; }
              if (d) err('\\( 를 ) 로 닫아 주세요.', line);
              parts.push(s, tokenize(src.slice(i + 2, j - 1), line)); s = ''; i = j; continue;
            }
            s += ({ n: '\n', t: '\t', '"': '"', '\\': '\\' })[n] || n; i += 2; continue;
          }
          s += src[i++];
        }
        parts.push(s); add('str', '', { parts }); continue;
      }
      if (c === "'") err("Swift에서는 글자를 작은따옴표(')가 아니라 큰따옴표(\")로 감싸요.", line);
      const op = OPS.find((o) => src.startsWith(o, i));
      if (!op) err(`알 수 없는 기호가 있어요: ${c}`, line);
      add('op', op); i += op.length;
    }
    out.push({ type: 'end', v: '(코드 끝)', line, nl: true });
    return out;
  }

  function transpile(src, apiNames) {
    let toks = tokenize(src), p = 0, count = 0, loop = 0, inFunc = 0;
    const funcs = {}, calls = [];
    const root = new Map(); apiNames.forEach((n) => root.set(n, 'func'));
    const scopes = [root];
    const cur = () => toks[p];
    const is = (v) => cur().v === v && (cur().type === 'op' || cur().type === 'key');
    const eat = (v) => is(v) && (p++, true);
    const need = (v, why) => { if (!eat(v)) err(why || `‘${v}’이(가) 필요한 자리에 ‘${cur().v || '글자'}’이(가) 있어요.`, cur().line); };
    const ident = (what) => { if (cur().type !== 'id') err(`${what} 이름이 필요해요.`, cur().line); return toks[p++].v; };
    const find = (n) => { for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(n)) return scopes[i].get(n); return null; };
    const declare = (n, k, line) => {
      const s = scopes[scopes.length - 1];
      if (s !== root && s.has(n)) err(`‘${n}’은(는) 이미 만든 이름이에요. 값을 바꿀 때는 let/var 없이 쓰세요.`, line);
      s.set(n, k);
    };

    // 함수는 만들기 전에 부를 수 있으므로 이름을 먼저 모은다
    toks.forEach((t, i) => { if (t.type === 'key' && t.v === 'func' && toks[i + 1].type === 'id') root.set(toks[i + 1].v, 'func'); });
    scopes.push(new Map());

    function type() {
      if (eat('[')) { type(); if (eat(':')) type(); need(']'); } else ident('자료형');
      eat('?');
    }
    function block(params) {
      need('{', '여기에 여는 중괄호 { 가 필요해요.');
      scopes.push(new Map()); (params || []).forEach((n) => scopes[scopes.length - 1].set(n, 'let'));
      const open = toks[p - 1].line;
      let js = '';
      while (!is('}')) { if (cur().type === 'end') err('여기서 연 중괄호 { 를 } 로 닫아 주세요.', open); js += statement(); }
      p++; scopes.pop();
      return js;
    }
    const cond = () => { const l = cur().line; return `__bool(${expr()},${l})`; };

    function statement() {
      if (eat(';')) return '';
      const t = cur(), line = t.line, prev = toks[p - 1];
      if (prev && !t.nl && ![';', '{', '}'].includes(prev.v)) err('명령은 한 줄에 하나씩 써 주세요.', line);
      const T = `__t(${line});`;
      if (t.type === 'key') {
        if (NOPE.has(t.v)) err(`‘${t.v}’ 문법은 이 학습용 Swift에서 아직 쓸 수 없어요.`, line);
        p++;
        if (t.v === 'import') { ident('모듈'); return ''; }
        count++;
        switch (t.v) {
          case 'let': case 'var': {
            const n = ident('변수');
            if (eat(':')) type();
            if (!is('=')) err('이름 뒤에 = 와 처음 값을 써 주세요.', line);
            p++;
            const v = expr(); declare(n, t.v, line);
            return `${T}let $${n}=__copy(${v});\n`;
          }
          case 'func': {
            const n = ident('함수'), params = [], sig = [];
            need('(');
            while (!is(')')) {
              const a = ident('매개변수'); const b = cur().type === 'id' ? toks[p++].v : a;
              need(':', `매개변수 ‘${b}’ 뒤에 : 와 자료형을 써 주세요. 예: ${b}: Int`); type();
              params.push(b); sig.push(a === '_' ? null : a);
              if (!eat(',')) break;
            }
            need(')');
            if (eat('->')) type();
            funcs[n] = sig;
            inFunc++; const keep = loop; loop = 0;
            const b = block(params); inFunc--; loop = keep;
            return `function $${n}(${params.map((x) => '$' + x)}){${b}}\n`;
          }
          case 'if': return T + ifRest();
          case 'while': { const c = cond(); loop++; const b = block(); loop--; return `${T}while(${c}){__t(${line});${b}}\n`; }
          case 'repeat': {
            loop++; const b = block(); loop--;
            need('while', 'repeat { } 뒤에는 while 조건이 필요해요.');
            return `do{${T}${b}}while(${cond()});\n`;
          }
          case 'for': {
            const n = ident('반복 변수'); need('in', '반복 변수 뒤에 in 이 필요해요.');
            const v = expr(); loop++; const b = block([n]); loop--;
            return `${T}for(const $${n} of __iter(${v},${line})){__t(${line});${b}}\n`;
          }
          case 'break': case 'continue':
            if (!loop) err(`${t.v}은(는) 반복 안에서만 쓸 수 있어요.`, line);
            return `${T}${t.v};\n`;
          case 'return': {
            if (!inFunc) err('return은 함수 안에서만 쓸 수 있어요.', line);
            const v = !cur().nl && !is('}') && !is(';') ? expr() : '';
            return `${T}return ${v};\n`;
          }
        }
        err(`‘${t.v}’이(가) 여기에 올 수 없어요.`, line);
      }
      count++;
      const lhsTok = cur(), lhs = expr(), op = cur();
      if (op.type === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(op.v)) {
        if (lhsTok.type !== 'id' || /\)$/.test(lhs)) err('= 의 왼쪽에는 변수 이름이 와야 해요.', line);
        const kind = find(lhsTok.v);
        if (kind !== 'var') err(`‘${lhsTok.v}’은(는) 바꿀 수 없는 값이에요. 바꾸려면 var로 만들어 주세요.`, line);
        p++;
        const v = expr();
        return `${T}${lhs}=${op.v === '=' ? `__copy(${v})` : `__op('${op.v[0]}',${lhs},${v},${line})`};\n`;
      }
      if (!/\)$/.test(lhs)) err(lhsTok.type === 'id' && find(lhsTok.v) === 'func'
        ? `함수를 부르려면 괄호가 필요해요: ${lhsTok.v}()` : '이 줄은 아무 일도 하지 않아요. 명령이 맞는지 확인해 보세요.', line);
      return `${T}${lhs};\n`;
    }
    function ifRest() {
      if (is('let') || is('var')) err('if let 문법은 이 학습용 Swift에서 아직 쓸 수 없어요.', cur().line);
      let js = `if(${cond()}){${block()}}`;
      if (eat('else')) {
        const line = cur().line;
        if (eat('if')) { count++; js += `else{__t(${line});${ifRest()}}`; } else js += `else{${block()}}`;
      }
      return js + '\n';
    }

    const LEVELS = [['||'], ['&&'], ['==', '!=', '<', '>', '<=', '>='], ['..<', '...'], ['+', '-'], ['*', '/', '%']];
    function expr() {
      const c = binary(0);
      if (!is('?')) return c;
      const l = cur().line; p++;
      const a = expr(); need(':'); const b = expr();
      return `(__bool(${c},${l})?${a}:${b})`;
    }
    function binary(lv) {
      if (lv === LEVELS.length) return unary();
      let a = binary(lv + 1);
      while (cur().type === 'op' && LEVELS[lv].includes(cur().v)) {
        const o = toks[p++], b = binary(lv + 1), l = o.line;
        if (o.v === '&&' || o.v === '||') a = `(__bool(${a},${l})${o.v}__bool(${b},${l}))`;
        else if (o.v === '..<' || o.v === '...') a = `__range(${a},${b},${o.v === '...'},${l})`;
        else a = `__op('${o.v}',${a},${b},${l})`;
      }
      return a;
    }
    function unary() {
      const l = cur().line;
      if (eat('!')) return `(!__bool(${unary()},${l}))`;
      if (eat('-')) return `(-${unary()})`;
      return postfix();
    }
    function args() {
      const list = [];
      while (!is(')')) {
        let label = null;
        if ((cur().type === 'id' || cur().type === 'key') && toks[p + 1].v === ':') { label = cur().v; p += 2; }
        list.push({ label, js: expr() });
        if (!eat(',')) break;
      }
      need(')', '괄호 ) 를 닫아 주세요.');
      return list;
    }
    function postfix() {
      const t = toks[p++]; let js;
      if (t.type === 'num') js = t.v;
      else if (t.type === 'str') {
        js = '(' + t.parts.map((x) => {
          if (typeof x === 'string') return JSON.stringify(x);
          const st = toks, sp = p; toks = x; p = 0;
          const e = expr(); if (cur().type !== 'end') err('\\( ) 안의 식을 확인해 주세요.', t.line);
          toks = st; p = sp; return `__str(${e})`;
        }).join('+') + ')';
      } else if (t.v === 'true' || t.v === 'false') js = t.v;
      else if (t.type === 'op' && t.v === '(') { js = '(' + expr() + ')'; need(')', '괄호 ) 를 닫아 주세요.'); } else if (t.type === 'op' && t.v === '[') {
        if (cur().type === 'id' && TYPES.has(cur().v) && toks[p + 1].v === ']') { p += 2; need('('); need(')'); js = '[]'; } else {
          const a = [];
          while (!is(']')) { a.push(expr()); if (!eat(',')) break; }
          need(']', '대괄호 ] 를 닫아 주세요.'); js = '[' + a + ']';
        }
      } else if (t.type === 'id') {
        const call = is('(') && !cur().nl;
        if (call && ['print', 'abs', 'max', 'min', 'stride', 'Int', 'Double', 'String'].includes(t.v) && find(t.v) == null) {
          p++; const a = args();
          js = `__lib.${t.v}(${a.map((x) => x.js)}${t.v === 'stride' ? (a.length ? ',' : '') + (a.some((x) => x.label === 'through')) : ''})`;
        } else {
          const k = find(t.v);
          if (k == null) err(`‘${t.v}’이라는 이름을 몰라요. 철자와 대문자, 소문자를 확인해 보세요.`, t.line);
          if (call) {
            if (k !== 'func') err(`‘${t.v}’은(는) 함수가 아니에요.`, t.line);
            p++; const a = args();
            calls.push({ n: t.v, labels: a.map((x) => x.label), line: t.line });
            js = `$${t.v}(${a.map((x) => x.js)})`;
          } else js = '$' + t.v;
        }
      } else err(`‘${t.v}’이(가) 여기에 올 수 없어요.`, t.line);

      while (!cur().nl) {
        const l = cur().line;
        if (eat('[')) { const i = expr(); need(']'); js = /^\$/.test(js) ? `${js}[__idx(${js},${i},${l})]` : `(${js})[${i}]`; } else if (is('.')) {
          p++; const m = ident('속성');
          if (is('(')) {
            p++; const a = args().map((x) => x.js);
            if (m === 'append' && find(t.v) === 'let') err(`‘${t.v}’은(는) let으로 만들어서 바꿀 수 없어요. var로 만들어 주세요.`, l);
            js = `__call(${js},'${m}',[${a}],${l})`;
          } else js = `__prop(${js},'${m}',${l})`;
        } else break;
      }
      return js;
    }

    let js = '';
    while (cur().type !== 'end') {
      if (is('}')) err('짝이 맞지 않는 } 가 있어요.', cur().line);
      js += statement();
    }
    calls.forEach((c) => {
      const sig = funcs[c.n]; if (!sig) return;
      if (sig.length !== c.labels.length) err(`${c.n} 함수에는 값을 ${sig.length}개 넣어야 해요.`, c.line);
      sig.forEach((s, i) => {
        if (s !== c.labels[i]) err(s ? `${c.n} 함수를 부를 때는 이름표 ‘${s}:’를 붙여야 해요.` : `${c.n} 함수의 ${i + 1}번째 값에는 이름표를 붙이지 않아요.`, c.line);
      });
    });
    return { js, count };
  }

  const kind = (v) => Array.isArray(v) ? '배열' : ({ number: '수', string: '글자', boolean: '참/거짓' })[typeof v] || '빈 값';
  const runtime = {
    __bool(v, l) { if (typeof v !== 'boolean') err(`조건 자리에는 참/거짓이 와야 하는데 ${kind(v)}이(가) 왔어요.`, l); return v; },
    __copy: (v) => Array.isArray(v) ? v.slice() : v,
    __str: (v) => Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v),
    __iter(v, l) { if (v == null || typeof v === 'number' || typeof v === 'boolean') err('for에는 범위(0..<5)나 배열이 필요해요.', l); return v; },
    __range(a, b, inc, l) {
      if (a > b) err('범위의 앞 수가 뒤 수보다 커요.', l);
      if (b - a > 1e5) err('범위가 너무 커요.', l);
      const r = []; for (let i = a; inc ? i <= b : i < b; i++) r.push(i); return r;
    },
    __idx(a, i, l) { if (i < 0 || i >= a.length) err(`배열에 ${i}번 자리가 없어요. (0부터 ${a.length - 1}까지)`, l); return i; },
    __op(o, a, b, l) {
      if (typeof a !== typeof b) err(`${kind(a)}와(과) ${kind(b)}을(를) ‘${o}’로 함께 계산할 수 없어요.`, l);
      switch (o) {
        case '+': return Array.isArray(a) ? a.concat(b) : a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': case '%':
          if (b === 0) err('0으로 나눌 수 없어요.', l);
          return o === '%' ? a % b : Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b;
        case '==': return Array.isArray(a) ? JSON.stringify(a) === JSON.stringify(b) : a === b;
        case '!=': return Array.isArray(a) ? JSON.stringify(a) !== JSON.stringify(b) : a !== b;
        case '<': return a < b; case '>': return a > b; case '<=': return a <= b; default: return a >= b;
      }
    },
    __prop(o, m, l) {
      if (o != null && typeof o === 'object' || typeof o === 'string') {
        if (m === 'count') return o.length;
        if (m === 'isEmpty') return o.length === 0;
        if (m === 'first') return o[0];
        if (m === 'last') return o[o.length - 1];
      }
      return err(`‘.${m}’은(는) 이 학습용 Swift에서 쓸 수 없어요.`, l);
    },
    __call(o, m, a, l) {
      if (Array.isArray(o)) {
        const num = (x, y) => x < y ? -1 : x > y ? 1 : 0;
        switch (m) {
          case 'append': o.push(a[0]); return undefined;
          case 'reversed': return o.slice().reverse();
          case 'sorted': return o.slice().sort(num);
          case 'contains': return o.includes(a[0]);
          case 'removeLast': if (!o.length) err('빈 배열에서는 꺼낼 수 없어요.', l); return o.pop();
          case 'removeFirst': if (!o.length) err('빈 배열에서는 꺼낼 수 없어요.', l); return o.shift();
          case 'max': return o.slice().sort(num).pop();
          case 'min': return o.slice().sort(num)[0];
        }
      }
      return err(`‘.${m}()’은(는) 이 학습용 Swift에서 쓸 수 없어요.`, l);
    },
  };
  const lib = (world) => ({
    print: (...a) => world.print(a.map(runtime.__str).join(' ')),
    abs: Math.abs, max: Math.max, min: Math.min,
    Int: (v) => Math.trunc(Number(v)), Double: Number, String: runtime.__str,
    stride(a, b, by, through) {
      if (!by) err('stride의 by에는 0이 아닌 수를 넣어 주세요.', world.loc);
      const r = []; for (let i = a; (by > 0 ? (through ? i <= b : i < b) : (through ? i >= b : i > b)) && r.length < 1e5; i += by) r.push(i); return r;
    },
  });
  window.Swift = { transpile, runtime, lib };
})();
