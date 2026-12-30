/* 격자 세계: 지도 읽기, 명령 실행, 목표 검사.
 * 화면과 상관없이 동작하며, 실행 과정을 frames에 기록해 나중에 재생한다. */
(function () {
  'use strict';
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // 동, 북, 서, 남
  const HERO = { '>': 0, '^': 1, '<': 2, 'v': 3 };
  const MAX_FRAMES = 6000;

  /** 학생에게 그대로 보여 줄 수 있는 오류 */
  class StudentError extends Error {
    constructor(message, loc) { super(message); this.loc = loc == null ? null : loc; }
  }

  const key = (x, y) => x + ',' + y;

  /** 지도 문자를 세계 정보로 바꾼다. 문자 뜻은 docs/teacher-guide.md 참고 */
  function parse(spec) {
    const rows = spec.map.length, cols = spec.map[0].length;
    const w = { rows, cols, walls: new Set(), items: {}, targets: [], goal: null, values: {}, actors: {}, hero: null };
    spec.map.forEach((line, i) => {
      if (line.length !== cols) throw new Error('지도의 줄 길이가 서로 달라요: "' + line + '"');
      const y = rows - i;
      [...line].forEach((ch, j) => {
        const x = j + 1, k = key(x, y);
        if (ch === '.') return;
        if (ch === '#') w.walls.add(k);
        else if (ch in HERO) w.hero = { x, y, d: HERO[ch] };
        else if (ch === 'o') w.items[k] = 1;
        else if (ch >= '2' && ch <= '9') w.items[k] = +ch;
        else if (ch === 'T') w.targets.push(k);
        else if (ch === 'G') w.goal = k;
        else if (spec.actors && ch in spec.actors) { w.walls.add(k); w.actors[k] = spec.actors[ch]; } // 등장인물은 벽처럼 길을 막는다
        else if (spec.values && ch in spec.values) w.values[k] = spec.values[ch];
        else throw new Error('지도에 모르는 문자가 있어요: ' + ch);
      });
    });
    if (!w.hero) throw new Error('지도에 주인공(> ^ < v)이 없어요.');
    if (spec.under === 'o') w.items[key(w.hero.x, w.hero.y)] = 1;
    w.carry = spec.carry || 0;
    w.report = spec.report || null;
    return w;
  }

  class World {
    constructor(spec, words) {
      this.info = parse(spec);
      this.words = Object.assign({ hero: '주인공', item: '물건', wall: '벽', target: '놓을 곳', goal: '도착점' }, words);
      this.hero = Object.assign({}, this.info.hero);
      this.items = Object.assign({}, this.info.items);
      this.carry = this.info.carry;
      this.reports = [];
      this.output = [];
      this.loc = null;
      this.failed = null;
      this.frames = [];
      this.say_ = '';
      this.push(false);
    }

    snapshot(acted) {
      return { loc: this.loc, x: this.hero.x, y: this.hero.y, d: this.hero.d, items: this.items,
        carry: this.carry, say: this.say_, reports: this.reports.length, out: this.output.length, acted };
    }
    push(acted) {
      if (this.frames.length > MAX_FRAMES) this.fail('실행이 끝나지 않아요. 끝없이 되풀이되는 곳이 있는지, 멈추는 조건이 맞는지 확인해 보세요.');
      this.frames.push(this.snapshot(acted));
    }
    /** 문장 하나를 실행하기 직전에 불린다 */
    tick(loc) {
      this.loc = loc;
      this.say_ = '';
      this.push(false);
      return true;
    }
    act() {
      const last = this.frames[this.frames.length - 1];
      if (last.loc === this.loc && !last.acted && this.frames.length > 1) this.frames[this.frames.length - 1] = this.snapshot(true);
      else this.push(true);
    }
    fail(message) {
      if (!this.failed) this.failed = new StudentError(message, this.loc);
      throw this.failed;
    }

    clear(turn) {
      const [dx, dy] = DIRS[(this.hero.d + turn + 4) % 4];
      const x = this.hero.x + dx, y = this.hero.y + dy;
      return x >= 1 && y >= 1 && x <= this.info.cols && y <= this.info.rows && !this.info.walls.has(key(x, y));
    }
    get here() { return key(this.hero.x, this.hero.y); }

    move() {
      if (!this.clear(0)) this.bumped = true, this.fail('앞이 막혀 있어서 더 갈 수 없어요. (' + this.words.wall + ' 또는 지도 끝)');
      const [dx, dy] = DIRS[this.hero.d];
      this.hero.x += dx; this.hero.y += dy;
      this.act();
    }
    turn_left() { this.hero.d = (this.hero.d + 1) % 4; this.act(); }
    turn_right() { this.hero.d = (this.hero.d + 3) % 4; this.act(); }
    take() {
      const n = this.items[this.here] || 0;
      if (!n) this.fail('이 칸에는 주울 것이 없어요. (' + this.words.item + ')');
      this.items = Object.assign({}, this.items);
      if (n === 1) delete this.items[this.here]; else this.items[this.here] = n - 1;
      this.carry++;
      this.act();
    }
    put() {
      if (!this.carry) this.fail('내려놓을 것을 가지고 있지 않아요. (' + this.words.item + ')');
      this.items = Object.assign({}, this.items, { [this.here]: (this.items[this.here] || 0) + 1 });
      this.carry--;
      this.act();
    }
    front_is_clear() { return this.clear(0); }
    left_is_clear() { return this.clear(1); }
    right_is_clear() { return this.clear(-1); }
    object_here() { return !!this.items[this.here]; }
    has_item() { return this.carry > 0; }
    at_goal() { return this.info.goal === this.here; }
    scan() { return this.info.values[this.here] || 0; }
    report(v) { this.reports.push(v); this.say_ = '보고: ' + v; this.act(); }
    say(v) { this.say_ = String(v); this.act(); }
    print(text) { this.output.push(String(text)); }

    /** 목표 목록과 달성 여부. 목표는 지도에서 저절로 정해진다. */
    checks() {
      const list = [], w = this.info, W = this.words;
      const left = Object.keys(this.items);
      if (w.targets.length) {
        list.push({ text: `${W.item}: 모든 ${W.target}에 놓기`, ok: w.targets.every((k) => this.items[k]) });
        list.push({ text: `다른 곳에 ${W.item} 남기지 않기`, ok: left.every((k) => w.targets.includes(k)) && !this.carry });
      } else if (Object.keys(w.items).length) {
        list.push({ text: `${W.item} 모두 줍기`, ok: left.length === 0 });
      }
      if (w.report) {
        const same = this.reports.length === w.report.length &&
          w.report.every((v, i) => typeof this.reports[i] === 'number' && Math.abs(this.reports[i] - v) < 1e-9);
        list.push({ text: w.report.length > 1 ? '알맞은 순서로 모두 보고하기' : '알맞은 수 보고하기', ok: same });
      }
      if (w.goal) list.push({ text: `${W.goal}에서 멈추기`, ok: this.here === w.goal });
      return list;
    }
  }

  World.API = ['move', 'turn_left', 'turn_right', 'take', 'put', 'front_is_clear', 'left_is_clear',
    'right_is_clear', 'object_here', 'has_item', 'at_goal', 'scan', 'report', 'say'];
  World.camel = (s) => s.replace(/_(\w)/g, (m, c) => c.toUpperCase());
  window.World = World;
  window.StudentError = StudentError;
})();
