/* 스크래치 방식의 블록 코딩 (Blockly 사용) */
(function () {
  'use strict';
  const { camel } = World;
  const M = Blockly.Msg;
  Blockly.config.snapRadius = 60; Blockly.config.connectingSnapRadius = 80; // 조금 어긋나게 놓아도 붙는다
  Object.assign(M, {
    CONTROLS_REPEAT_TITLE: '%1 번 반복하기', CONTROLS_REPEAT_INPUT_DO: '', CONTROLS_WHILEUNTIL_INPUT_DO: '', CONTROLS_FOREACH_INPUT_DO: '',
    CONTROLS_WHILEUNTIL_OPERATOR_WHILE: '~인 동안 반복하기:', CONTROLS_WHILEUNTIL_OPERATOR_UNTIL: '~일 때까지 반복하기:',
    CONTROLS_IF_MSG_THEN: '이라면', CONTROLS_IF_MSG_ELSEIF: '아니고 만약', CONTROLS_IF_ELSEIF_TITLE_ELSEIF: '아니고 만약',
    LOGIC_NEGATE_TITLE: '%1 이(가) 아니다', MATH_CHANGE_TITLE: '%1 을(를) %2 만큼 바꾸기', VARIABLES_SET: '%1 을(를) %2 (으)로 정하기',
    CONTROLS_FOREACH_TITLE: '%2 에서 하나씩 꺼내 %1 에 담으며 반복하기',
    PROCEDURES_DEFNORETURN_TITLE: '정의하기', PROCEDURES_DEFNORETURN_PROCEDURE: '내 명령', PROCEDURES_DEFNORETURN_COMMENT: '',
    MATH_MODULO_TITLE: '%1 ÷ %2 의 나머지',
  });

  // 변수 이름에 한글을 그대로 쓴다 (기본값은 한글을 기호로 바꾼다)
  Blockly.Names.prototype.safeName = function (name) {
    const s = (name || '이름없음').trim().replace(/[^\p{L}\p{N}_]/gu, '_');
    return /^\d/.test(s) ? '_' + s : s;
  };

  const TEXT = {
    move: '앞으로 한 칸 가기', turn_left: '↺ 왼쪽으로 돌기', turn_right: '↻ 오른쪽으로 돌기', take: '물건 줍기', put: '물건 내려놓기',
    front_is_clear: '앞이 비어 있다', left_is_clear: '왼쪽이 비어 있다', right_is_clear: '오른쪽이 비어 있다',
    object_here: '여기에 물건이 있다', has_item: '물건을 가지고 있다', at_goal: '도착점에 있다', scan: '여기에 적힌 수',
    report: '%1 보고하기', say: '%1 말하기',
  };
  const ACT = ['move', 'turn_left', 'turn_right', 'take', 'put'], BOOL = ['front_is_clear', 'left_is_clear', 'right_is_clear', 'object_here', 'has_item', 'at_goal'];
  const defs = [{ type: 'start', message0: '⚑ 시작하면', nextStatement: null, style: 'event_blocks', hat: 'cap' }];
  ACT.forEach((n) => defs.push({ type: n, message0: TEXT[n], previousStatement: null, nextStatement: null, style: 'motion_blocks' }));
  BOOL.forEach((n) => defs.push({ type: n, message0: TEXT[n], output: 'Boolean', style: 'sensing_blocks' }));
  defs.push({ type: 'scan', message0: TEXT.scan, output: 'Number', style: 'sensing_blocks' });
  ['report', 'say'].forEach((n) => defs.push({ type: n, message0: TEXT[n], args0: [{ type: 'input_value', name: 'V' }], inputsInline: true, previousStatement: null, nextStatement: null, style: 'looks_blocks' }));
  Blockly.common.defineBlocksWithJsonArray(defs);
  const ifInit = Blockly.Blocks.controls_if.init; // 스크래치처럼 ‘제어’ 색으로
  Blockly.Blocks.controls_if.init = function () { ifInit.call(this); this.setStyle('loop_blocks'); };

  const PY = python.pythonGenerator, JS = javascript.javascriptGenerator;
  PY.INDENT = '    ';
  [[PY, (n) => n, ''], [JS, camel, ';']].forEach(([g, name, end]) => {
    g.forBlock.start = () => '';
    ACT.forEach((n) => { g.forBlock[n] = () => `${name(n)}()${end}\n`; });
    [...BOOL, 'scan'].forEach((n) => { g.forBlock[n] = () => [`${name(n)}()`, g === PY ? python.Order.FUNCTION_CALL : javascript.Order.FUNCTION_CALL]; });
    ['report', 'say'].forEach((n) => { g.forBlock[n] = (b) => `${name(n)}(${g.valueToCode(b, 'V', 99) || (n === 'say' ? "''" : '0')})${end}\n`; });
  });
  PY.forBlock.math_change = (b, g) => `${g.getVariableName(b.getFieldValue('VAR'))} += ${g.valueToCode(b, 'DELTA', python.Order.ADDITIVE) || '0'}\n`;
  JS.addReservedWords(World.API.map(camel).join(',') + ',__t,print,console');
  PY.addReservedWords(World.API.join(','));

  const style = (c, d, e) => ({ colourPrimary: c, colourSecondary: e, colourTertiary: d });
  const theme = Blockly.Theme.defineTheme('story', {
    base: Blockly.Themes.Zelos,
    blockStyles: {
      event_blocks: Object.assign(style('#FFBF00', '#CC9900', '#FFD966'), { hat: 'cap' }), motion_blocks: style('#4C97FF', '#3373CC', '#A6CBFF'),
      sensing_blocks: style('#3E9DBD', '#2E8EB8', '#A9D7E6'), looks_blocks: style('#9966FF', '#774DCB', '#CCB3FF'),
      loop_blocks: style('#E08A00', '#B86F00', '#FFD28A'), logic_blocks: style('#3F9B3F', '#2F7D2F', '#A6D9A6'), math_blocks: style('#3F9B3F', '#2F7D2F', '#A6D9A6'),
      text_blocks: style('#3F9B3F', '#2F7D2F', '#A6D9A6'), variable_blocks: style('#E8711A', '#C25A0F', '#FFC494'), list_blocks: style('#D9562B', '#B0431F', '#F7B9A3'),
      procedure_blocks: style('#E0506B', '#B93C55', '#F5B0BD'),
    },
    fontStyle: { family: 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif', weight: '600', size: 12 },
    componentStyles: { toolboxBackgroundColour: '#E9EFF1', toolboxForegroundColour: '#17262D', flyoutBackgroundColour: '#F5F8F9', flyoutOpacity: 1, scrollbarColour: '#A9B7BD' },
    startHats: false,
  });

  const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
  const B = (type, more) => Object.assign({ kind: 'block', type }, more);
  function toolbox(level, hidden) {
    const show = (list) => list.filter((n) => !hidden.includes(n)).map((n) => B(n));
    const cat = (name, colour, contents, custom) => Object.assign({ kind: 'category', name, colour }, custom ? { custom } : { contents });
    const c = [cat('동작', '#4C97FF', show(ACT))];
    c.push(cat('말하기', '#9966FF', [B('say', { inputs: { V: { shadow: { type: 'text', fields: { TEXT: '안녕!' } } } } })].concat(level >= 3 ? [B('report', { inputs: { V: num(0) } })] : [])));
    if (level >= 2) {
      c.push(cat('제어', '#E08A00', [B('controls_repeat_ext', { inputs: { TIMES: num(10) } }), B('controls_whileUntil'), B('controls_if'),
        B('controls_if', { extraState: { hasElse: true } })].concat(level >= 4 ? [B('controls_if', { extraState: { elseIfCount: 1, hasElse: true } })] : [])));
      c.push(cat('감지', '#3E9DBD', show(BOOL).concat(level >= 3 ? [B('scan')] : [])));
      c.push(cat('연산', '#3F9B3F', [B('logic_negate'), B('logic_operation')].concat(level >= 3 ? [
        B('logic_compare', { fields: { OP: 'LT' }, inputs: { B: num(10) } }), B('logic_compare', { fields: { OP: 'GT' } }), B('logic_compare'), B('math_number'), B('math_arithmetic', { inputs: { A: num(1), B: num(1) } }),
        B('math_modulo', { inputs: { DIVISOR: num(2) } })] : [])));
    }
    if (level >= 3) c.push(cat('변수', '#E8711A', null, 'VARIABLE'));
    if (level >= 4) c.push(cat('리스트', '#D9562B', [B('lists_create_empty'), B('lists_setIndex', { fields: { MODE: 'INSERT', WHERE: 'LAST' } }), B('lists_reverse'), B('controls_forEach'), B('lists_length'),
      B('lists_getIndex')]));
    c.push(cat('내 블록', '#E0506B', null, 'PROCEDURE'));
    return { kind: 'categoryToolbox', contents: c };
  }

  // 넓은 화면에서는 블록 목록이 열려도 가리지 않게 오른쪽에 둔다
  const start = (el) => ({ blocks: { languageVersion: 0, blocks: [{ type: 'start', x: el.clientWidth < 480 ? 20 : 240, y: 40, deletable: false }] } });
  const Blocks = {
    ws: null,
    mount(el, level, hidden, saved, onChange) {
      this.unmount();
      const ws = this.ws = Blockly.inject(el, {
        toolbox: toolbox(level, hidden || []), theme, renderer: 'zelos', sounds: false, trashcan: true, media: 'https://cdn.jsdelivr.net/npm/blockly@11.2.1/media/',
        zoom: { controls: true, startScale: 0.85, minScale: 0.4, maxScale: 1.6 }, move: { scrollbars: true, drag: true, wheel: true }, grid: { spacing: 40, length: 2, colour: '#D5DCE1' },
      });
      Blockly.Events.disable(); // 불러오기는 ‘취소’ 대상이 아니다
      try { Blockly.serialization.workspaces.load(saved || start(el), ws); } catch (e) { ws.clear(); Blockly.serialization.workspaces.load(start(el), ws); }
      Blockly.Events.enable();
      ws.addChangeListener(Blockly.Events.disableOrphans); // 어디에도 붙지 않은 블록은 실행하지 않는다
      ws.addChangeListener((e) => { onChange(!e.isUiEvent && e.type !== Blockly.Events.FINISHED_LOADING); });
      return ws;
    },
    unmount() { if (this.ws) { this.ws.dispose(); this.ws = null; } },
    get selected() { const b = Blockly.common.getSelected(); return this.ws && b && b.workspace === this.ws && b.isDeletable && b.isDeletable() && b.dispose ? b : null; },
    can() { return { undo: this.ws.getUndoStack().length > 0, redo: this.ws.getRedoStack().length > 0, line: !!this.selected, all: this.ws.getAllBlocks(false).some((b) => b.isDeletable()) }; },
    group(fn) { Blockly.Events.setGroup(true); try { fn(); } finally { Blockly.Events.setGroup(false); } },
    removeSelected() { const b = this.selected; if (b) this.group(() => b.dispose(true, true)); }, // 아래에 붙은 블록은 남긴다
    removeAll() { this.group(() => this.ws.getAllBlocks(false).forEach((b) => { if (!b.isDeadOrDying() && b.isDeletable()) b.dispose(false); })); },
    save() { return Blockly.serialization.workspaces.save(this.ws); },
    js(ws) {
      JS.STATEMENT_PREFIX = '__t(%1);\n'; JS.INFINITE_LOOP_TRAP = '__t(%1);\n';
      return JS.workspaceToCode(ws || this.ws);
    },
    python(ws) {
      return PY.workspaceToCode(ws || this.ws).replace(/^[\p{L}\p{N}_]+ = None\n/gmu, '').replace(/^from numbers import Number\n/m, '').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    },
  };
  window.Blocks = Blocks;
})();
