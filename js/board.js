/* 격자 세계를 SVG로 그린다. 스토리마다 그림이 다르다. */
(function () {
  'use strict';
  // 모든 그림은 64×64 칸 기준이고, 주인공은 위에서 본 모습으로 오른쪽(동쪽)을 본다.
  const ART = {
    forest: {
      hero: '<path d="M34 12C20 8 8 16 4 32C8 48 20 56 34 52Z" fill="#9E2620"/><path d="M8 32H26M12 22L26 26M12 42L26 38" stroke="#7E1C17" stroke-width="2.5"/><rect x="36" y="46" width="18" height="13" rx="4" fill="#A8713B"/><path d="M38 52H52" stroke="#E9C58A" stroke-width="3"/><circle cx="45" cy="46" r="5" fill="#F6D2B0"/><circle cx="44" cy="17" r="5" fill="#F6D2B0"/><circle cx="43" cy="32" r="16" fill="#F6D2B0"/><circle cx="53" cy="27" r="2.2" fill="#2B1B12"/><circle cx="53" cy="37" r="2.2" fill="#2B1B12"/><path d="M42 14C28 12 18 20 14 32C18 44 28 52 42 50C49 46 49 40 47 32C49 24 49 18 42 14Z" fill="#D8453A"/>',
      item: PROPS.flower,
      wall: '<rect x="28" y="42" width="8" height="16" fill="#6B4A2E"/><path d="M32 4L50 28H42L56 48H8L22 28H14Z" fill="#3E6B45"/><path d="M32 4L50 28H42L56 48H32Z" fill="#325A3A"/>',
      goal: '<path d="M10 30L32 10L54 30V56H10Z" fill="#E9C58A"/><path d="M4 32L32 6L60 32L55 37L32 16L9 37Z" fill="#8E3B2C"/><rect x="26" y="38" width="12" height="18" rx="6" fill="#6B4A2E"/><rect x="42" y="36" width="8" height="8" fill="#FFF0A8"/>',
      target: '<ellipse cx="32" cy="36" rx="23" ry="17" fill="#8A6238"/><ellipse cx="32" cy="34" rx="15" ry="10" fill="#5F4124"/><path d="M12 30L22 42M52 30L42 44M28 52L38 48" stroke="#C49A62" stroke-width="3" stroke-linecap="round"/>',
    },
    museum: {
      hero: '<ellipse cx="28" cy="32" rx="19" ry="23" fill="#37465E"/><ellipse cx="34" cy="32" rx="19" ry="18" fill="#B98B52"/><ellipse cx="31" cy="32" rx="12" ry="11" fill="#D3A768"/><path d="M22 23C20 28 20 36 22 41" stroke="#6E2B34" stroke-width="4" fill="none"/><circle cx="55" cy="42" r="6" fill="#CFE8F2" stroke="#37465E" stroke-width="3"/>',
      item: '<path d="M20 24H44L52 34L32 54L12 34Z" fill="#39A9C9"/><path d="M20 24L26 34L32 54L12 34Z" fill="#7FD0E4"/><path d="M26 34H38L32 54Z" fill="#B9EAF5"/>',
      wall: '<rect width="64" height="64" fill="#40395E"/><rect x="8" y="8" width="48" height="48" fill="#544B78"/><rect x="15" y="15" width="34" height="34" fill="#C9A24B"/><rect x="20" y="20" width="24" height="24" fill="#F1E7CF"/><path d="M20 44L29 32L35 38L39 34L44 40V44Z" fill="#8A7FB0"/>',
      goal: '<rect x="12" y="6" width="40" height="52" fill="#2E8B62"/><rect x="17" y="11" width="30" height="47" fill="#DDF3E6"/><circle cx="41" cy="36" r="3" fill="#2E8B62"/><path d="M23 24H33M29 19L34 24L29 29" stroke="#2E8B62" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      target: '<rect x="8" y="18" width="48" height="34" fill="#8B6A3F"/><rect x="13" y="23" width="38" height="24" fill="#5A4225"/>',
    },
    mars: {
      hero: '<g fill="#3A3F47"><rect x="10" y="6" width="14" height="10" rx="3"/><rect x="40" y="6" width="14" height="10" rx="3"/><rect x="10" y="48" width="14" height="10" rx="3"/><rect x="40" y="48" width="14" height="10" rx="3"/></g><rect x="8" y="14" width="46" height="36" rx="6" fill="#F3F1EC"/><rect x="12" y="19" width="20" height="26" fill="#2F5D8C"/><path d="M12 28H32M12 36H32M22 19V45" stroke="#8FB9DE" stroke-width="1.5"/><circle cx="44" cy="32" r="7" fill="#E8A13A"/><circle cx="46" cy="32" r="3" fill="#3A3F47"/>',
      item: '<rect x="22" y="18" width="20" height="36" rx="9" fill="#2F7FB8"/><rect x="22" y="30" width="20" height="9" fill="#F3F1EC"/><rect x="28" y="9" width="8" height="10" fill="#3A3F47"/><rect x="23" y="8" width="18" height="4" rx="2" fill="#3A3F47"/>',
      wall: '<path d="M4 58L10 30L24 12L42 10L56 28L61 58Z" fill="#8A4128"/><path d="M24 12L42 10L38 30L20 36Z" fill="#B05C3B"/><path d="M38 30L56 28L61 58H34Z" fill="#6E311D"/>',
      goal: '<path d="M6 50C6 20 58 20 58 50Z" fill="#DCE8EE"/><path d="M32 27.5V50M18 32V50M46 32V50" stroke="#8AA6B4" stroke-width="2.5"/><rect x="4" y="49" width="56" height="8" fill="#4B5A66"/><path d="M32 28V10L46 15L32 20" fill="#E8A13A" stroke="#4B5A66" stroke-width="2"/>',
      target: '<rect x="7" y="7" width="50" height="50" fill="none" stroke="#2F5D8C" stroke-width="5" stroke-dasharray="12 7"/><path d="M22 32H42M32 22V42" stroke="#2F5D8C" stroke-width="5"/>',
    },
    sea: {
      hero: '<ellipse cx="32" cy="32" rx="25" ry="15" fill="#F2B632"/><path d="M4 22L14 32L4 42Z" fill="#C98A14"/><rect x="24" y="12" width="13" height="7" rx="3" fill="#C98A14"/><rect x="24" y="45" width="13" height="7" rx="3" fill="#C98A14"/><circle cx="43" cy="32" r="8" fill="#DDF6FA" stroke="#8A5D08" stroke-width="3"/><circle cx="25" cy="32" r="4" fill="#C98A14"/>',
      item: '<g transform="rotate(28 32 32)"><rect x="24" y="20" width="16" height="34" rx="5" fill="#F4FAFB" stroke="#5E8790" stroke-width="2.5"/><rect x="28" y="10" width="8" height="10" fill="#D9483B"/><rect x="24" y="31" width="16" height="10" fill="#D9483B"/></g>',
      wall: '<path d="M32 60V34M32 44L16 30V14M32 40L48 26V10M32 34V8M16 22L8 14M48 18L57 12M22 58L10 44" stroke="#D65F6E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
      goal: '<path d="M24 58L28 18H36L40 58Z" fill="#F4FAFB"/><path d="M27 30H37L38 40H26Z" fill="#D9483B"/><rect x="26" y="8" width="12" height="11" fill="#F2B632"/><path d="M24 9L32 2L40 9Z" fill="#26434A"/><path d="M8 58H56" stroke="#26434A" stroke-width="6"/>',
      target: '<path d="M10 20H54L48 56H16Z" fill="none" stroke="#26434A" stroke-width="4"/>',
    },
  };
  const FLOOR = {
    forest: ['#DCE7C3', '#D0DEB2'], museum: ['#EFE8DA', '#E3D9C6'],
    mars: ['#EDB890', '#E5AB80'], sea: ['#AEDDE3', '#9ED3DB'],
  };
  const S = 64;
  const DUST = { forest: '#B9A77E', museum: '#C9BDA6', mars: '#C9774B' };
  const HOP = ['translate(0px,0px) scale(1)', 'translate(0px,-9px) scale(.97,1.06)', 'translate(0px,0px) scale(1.06,.94)', 'translate(0px,0px) scale(1)'];
  const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const still = () => calm.matches; // 기기에서 ‘동작 줄이기’를 켠 경우
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  class Board {
    /** props: 문제마다 바꿔 쓰는 그림. 예: { item: 'flower', goal: 'sign' } (js/art.js의 PROPS) */
    constructor(el, storyId, props) {
      this.el = el; this.kind = storyId; this.art = Object.assign({}, ART[storyId] || ART.forest);
      Object.keys(props || {}).forEach((k) => { this.art[k] = PROPS[props[k]]; });
      this.floor = FLOOR[storyId] || FLOOR.forest;
    }

    /** 처음 모습 그리기 */
    load(world, label) {
      const w = this.info = world.info;
      const at = (x, y) => `translate(${(x - 1) * S} ${(w.rows - y) * S})`;
      this.at = at;
      const put = (k, body, cls) => { const [x, y] = k.split(',').map(Number); return `<g transform="${at(x, y)}"><g${cls ? ` class="b-live ${cls}" data-k="${k}" style="animation-delay:${-((x * 5 + y * 3) % 7) * 230}ms"` : ''}>${body}</g></g>`; };
      let s = '';
      for (let y = 1; y <= w.rows; y++) for (let x = 1; x <= w.cols; x++) s += `<rect x="${(x - 1) * S}" y="${(w.rows - y) * S}" width="${S + 0.5}" height="${S + 0.5}" fill="${this.floor[(x + y) % 2]}"/>`;
      if (w.goal) s += put(w.goal, this.art.goal, 'b-goal');
      w.targets.forEach((k) => { s += put(k, this.art.target, 'b-target'); });
      w.walls.forEach((k) => { s += w.actors[k] ? put(k, FACES[w.actors[k]], 'b-actor') : put(k, this.art.wall); });
      Object.keys(w.values).forEach((k) => { s += put(k, `<circle cx="32" cy="32" r="21" fill="#fff" fill-opacity=".85"/><text x="32" y="41" class="b-num">${esc(w.values[k])}</text>`, 'b-val'); });
      s += '<g class="b-items"></g><g class="b-under"></g><g class="b-hero"><ellipse class="b-shadow" cx="32" cy="46" rx="20" ry="9"/><g class="b-hop"><g class="b-turn"><g class="b-gait">' + this.art.hero + '</g></g></g></g><g class="b-over"></g><g class="b-say"></g>';
      this.el.innerHTML = `<svg viewBox="0 0 ${w.cols * S} ${w.rows * S}" role="img" aria-label="${esc(label || '격자 세계')}" style="aspect-ratio:${w.cols}/${w.rows}">${s}</svg>`;
      const q = (c) => this.el.querySelector('.b-' + c);
      this.items = q('items'); this.hero = q('hero'); this.hop = q('hop'); this.turn = q('turn'); this.gait = q('gait');
      this.shadow = q('shadow'); this.under = q('under'); this.over = q('over'); this.sayEl = q('say');
      this.angle = null; this.last = null; this.drawn = {}; this.itemEls = {};
      this.show(world.frames[0], 0);
    }

    /* ---------- 움직임 ---------- */
    /** 그림 하나를 잠깐 움직인다. frames의 값은 모두 CSS transform */
    play(el, frames, ms, more) {
      if (!el || !el.animate || still()) return null;
      return el.animate(frames.map((f) => typeof f === 'string' ? { transform: f } : f), Object.assign({ duration: ms, easing: 'ease-out' }, more));
    }
    live(cls, k) { return this.el.querySelector(`.b-${cls}[data-k="${k}"]`); }
    pos(k) { const [x, y] = k.split(',').map(Number); return [(x - 1) * S, (this.info.rows - y) * S]; }
    /** 잠깐 나타났다 사라지는 그림 */
    spark(layer, x, y, body, frames, ms, more) {
      if (still()) return;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${x} ${y})`); g.innerHTML = `<g class="b-bit">${body}</g>`;
      layer.appendChild(g);
      const a = this.play(g.firstChild, frames, ms, Object.assign({ fill: 'both' }, more));
      if (a) a.onfinish = () => g.remove(); else g.remove();
    }
    /** 물건이 반짝일 때 퍼지는 별 */
    burst(x, y, n, far, ms, colors) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4, r = far * (0.7 + (i % 3) * 0.2), dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        this.spark(this.over, x, y, `<path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="${colors[i % colors.length]}"/>`,
          [{ transform: 'translate(0px,0px) scale(.3)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1.2) rotate(90deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${dx * 1.15}px,${dy * 1.15 + 8}px) scale(.2) rotate(160deg)`, opacity: 0 }], ms);
      }
    }
    /** 한 칸 걷기. 이야기마다 걸음걸이가 다르다 */
    walk(b, f, ms) {
      const t = ms * 0.8, kind = this.kind;
      const x = (b.x - 0.5) * S, y = (this.info.rows - b.y + 0.5) * S, back = [-(f.x - b.x), f.y - b.y];
      if (kind === 'mars') this.play(this.gait, ['translate(0px,0px)', 'translate(0px,-2.5px) rotate(-3deg)', 'translate(0px,2px) rotate(2deg)', 'translate(0px,-2px) rotate(-2deg)', 'translate(0px,0px)'], t);
      else if (kind === 'sea') this.play(this.gait, ['rotate(0deg)', 'rotate(-7deg) scale(1.08,.94)', 'rotate(6deg) scale(1.05,.97)', 'rotate(0deg)'], t);
      else {
        const h = kind === 'museum' ? 6 : 15, lean = kind === 'museum' ? 9 : 4;
        this.play(this.hop, ['translate(0px,0px) scale(1,1)', { transform: 'translate(0px,1px) scale(1.07,.92)', offset: 0.12 }, { transform: `translate(0px,${-h}px) scale(1.04,1.06)`, offset: 0.5 }, { transform: 'translate(0px,1px) scale(1.08,.91)', offset: 0.88 }, 'translate(0px,0px) scale(1,1)'], t);
        this.play(this.shadow, [{ opacity: 0 }, { opacity: 0.28, offset: 0.5 }, { opacity: 0 }], t);
        this.foot = !this.foot; const s = this.foot ? lean : -lean;
        this.play(this.gait, ['rotate(0deg)', `rotate(${s}deg)`, 'rotate(0deg)'], t);
      }
      if (ms < 150) return; // 빠를 때는 먼지를 그리지 않는다
      for (let i = 0; i < 3; i++) {
        const side = (i - 1) * 11, px = x + back[0] * 16 + back[1] * side, py = y + back[1] * 16 + back[0] * side + (kind === 'sea' ? 0 : 6);
        const body = kind === 'sea' ? `<circle r="${3 + i}" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="1.5"/>` : `<circle r="${4 + (i % 2) * 2}" fill="${DUST[kind] || DUST.forest}"/>`;
        const up = kind === 'sea' ? -30 - i * 6 : -7;
        this.spark(this.under, px, py, body, [{ transform: 'translate(0px,0px) scale(.4)', opacity: 0.85 }, { transform: `translate(${back[0] * 12 + (i - 1) * 4}px,${back[1] * 8 + up}px) scale(1.4)`, opacity: 0 }], Math.min(700, ms * 1.4), { delay: i * 40 });
      }
    }
    /** 바뀐 칸의 물건만 다시 그린다 */
    drawItems(items, ms) {
      const old = this.drawn; this.drawn = items;
      new Set([...Object.keys(old), ...Object.keys(items)]).forEach((k) => {
        const n = items[k] || 0, was = old[k] || 0;
        if (n === was) return;
        if (this.itemEls[k]) { this.itemEls[k].remove(); delete this.itemEls[k]; }
        const [px, py] = this.pos(k);
        if (n) {
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), [x, y] = k.split(',').map(Number);
          g.setAttribute('transform', this.at(x, y));
          g.innerHTML = `<g class="b-live b-item" style="animation-delay:${-((x * 5 + y * 3) % 7) * 230}ms">${this.art.item}${n > 1 ? `<circle cx="50" cy="14" r="12" fill="#1D2B33"/><text x="50" y="20" class="b-count">${n}</text>` : ''}</g>`;
          this.items.appendChild(g); this.itemEls[k] = g;
        }
        if (!ms) return;
        const t = Math.max(260, Math.min(650, ms * 1.1));
        if (n < was) { // 줍기: 튀어 올라 주인공에게 들어간다
          this.spark(this.over, px, py, this.art.item, [{ transform: 'translate(0px,0px) scale(1)', opacity: 1 }, { transform: 'translate(0px,-34px) scale(1.25) rotate(-12deg)', opacity: 1, offset: 0.45 }, { transform: 'translate(0px,2px) scale(.15) rotate(20deg)', opacity: 0.2 }], t);
          if (ms >= 80) this.burst(px + 32, py + 12, 6, 30, t, ['#FFD84A', '#FFFFFF', '#F2A03D']);
          this.play(this.gait, ['scale(1)', 'scale(1)', 'scale(1.16)', 'scale(1)'], t);
        } else { // 놓기: 떨어져 한 번 튄다
          this.spark(this.over, px, py, this.art.item, [{ transform: 'translate(0px,0px) scale(.3)', opacity: 0.6 }, { transform: 'translate(0px,-36px) scale(1.1) rotate(-8deg)', opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: 'translate(0px,0px) scale(1.1,.88)', opacity: 1, offset: 0.7 }, { transform: 'translate(0px,0px) scale(1)', opacity: 0 }], t);
          this.play(this.itemEls[k].firstChild, [{ transform: 'scale(1)', opacity: 0 }, { transform: 'scale(1.18,.8)', opacity: 0, offset: 0.65 }, { transform: 'translate(0px,-9px) scale(.96,1.06)', opacity: 1, offset: 0.82 }, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }], t);
          this.play(this.live('target', k), ['scale(1)', 'scale(1)', 'scale(1.12)', 'scale(1)'], t);
          this.play(this.gait, ['scale(1)', 'scale(.9,1.08)', 'scale(1)'], t);
        }
      });
    }
    /** 실행하는 동안 물건과 등장인물이 살랑살랑 움직인다 */
    running(on) { this.el.classList.toggle('running', !!on); }
    /** 실행이 끝났을 때: win 성공, ok 이 세계만 성공, bump 벽에 부딪힘, lose 실패 */
    end(kind) {
      const f = this.last, x = (f.x - 0.5) * S, y = (this.info.rows - f.y + 0.5) * S;
      if (kind === 'win' || kind === 'ok') {
        const up = kind === 'win' ? 24 : 12;
        this.play(this.hop, ['translate(0px,0px)', `translate(0px,${-up}px) scale(1.08)`, 'translate(0px,0px) scale(1.1,.9)', `translate(0px,${-up * 0.6}px)`, 'translate(0px,0px)'], 900);
        if (kind !== 'win') return;
        this.play(this.gait, ['rotate(0deg)', 'rotate(360deg)'], 700, { easing: 'ease-in-out' });
        this.burst(x, y, 14, 62, 1100, ['#FFD84A', '#FF7A6B', '#5CC8E0', '#8FD16A', '#FFFFFF']);
        this.play(this.live('goal', f.x + ',' + f.y), ['scale(1)', 'scale(1.15)', 'scale(1)', 'scale(1.08)', 'scale(1)'], 900);
        this.el.querySelectorAll('.b-actor').forEach((a, i) => this.play(a, HOP, 520, { delay: 150 + i * 90, iterations: 2 }));
      } else if (kind === 'bump') {
        this.play(this.gait, ['translate(0px,0px)', { transform: 'translate(15px,0px) scale(.82,1.12)', offset: 0.25 }, { transform: 'translate(-9px,0px) rotate(-8deg)', offset: 0.5 }, { transform: 'translate(2px,0px) rotate(5deg)', offset: 0.75 }, 'translate(0px,0px)'], 520);
        const [dx, dy] = [[1, 0], [0, -1], [-1, 0], [0, 1]][f.d];
        this.burst(x + dx * 30, y + dy * 30, 6, 24, 520, ['#FFD84A', '#FFFFFF']);
        this.play(this.live('actor', (f.x + dx) + ',' + (f.y - dy)), ['rotate(0deg)', 'rotate(0deg)', 'rotate(-9deg)', 'rotate(7deg)', 'rotate(0deg)'], 600);
      } else this.play(this.hop, ['rotate(0deg)', 'rotate(-9deg)', 'rotate(9deg)', 'rotate(-6deg)', 'rotate(4deg)', 'rotate(0deg)'], 600);
    }

    /** 실행 기록의 한 장면 보여 주기 */
    show(f, ms) {
      const w = this.info, b = this.last; this.last = f;
      this.drawItems(f.items, ms);
      const want = -90 * f.d;
      if (this.angle === null) this.angle = want;
      else { const diff = ((want - this.angle) % 360 + 540) % 360 - 180; this.angle += diff === -180 ? 180 : diff; }
      const t = `${Math.max(0, ms * 0.8)}ms`;
      this.hero.style.transitionDuration = this.turn.style.transitionDuration = t;
      this.hero.style.transform = `translate(${(f.x - 1) * S}px, ${(w.rows - f.y) * S}px)`;
      this.turn.style.transform = `rotate(${this.angle}deg)`;
      if (b && ms >= 60) {
        if (f.x !== b.x || f.y !== b.y) {
          this.walk(b, f, ms);
          const wait = { delay: ms * 0.5 }, long = Math.max(300, ms * 0.8);
          this.play(this.live('val', f.x + ',' + f.y), ['scale(1)', 'scale(1.22)', 'scale(1)'], long, wait);
          this.play(this.live('goal', f.x + ',' + f.y), ['scale(1)', 'scale(1.12)', 'scale(1)'], long, wait);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => this.play(this.live('actor', (f.x + dx) + ',' + (f.y + dy)), HOP, long, wait)); // 곁을 지나면 등장인물이 반응한다
        } else if (f.d !== b.d) this.play(this.gait, ['scale(1)', 'scale(.88)', 'scale(1.06)', 'scale(1)'], ms * 0.8);
        if (f.say && f.acted) this.play(this.gait, ['scale(1)', 'scale(1.14)', 'scale(.97)', 'scale(1)'], Math.max(220, ms * 0.8));
      }
      if (!f.say) { this.sayEl.innerHTML = ''; return; }
      const text = f.say.length > 14 ? f.say.slice(0, 13) + '…' : f.say;
      const W = w.cols * S, bw = Math.min(W, text.length * 20 + 28), hx = (f.x - 0.5) * S, hy = (w.rows - f.y) * S;
      const bx = Math.min(Math.max(0, hx - bw / 2), W - bw), by = hy >= 40 ? hy - 38 : hy + S + 2;
      this.sayEl.innerHTML = `<g style="transform-origin:${hx}px ${hy >= 40 ? by + 36 : by}px"><rect x="${bx}" y="${by}" width="${bw}" height="36" rx="8" fill="#1D2B33"/><text x="${bx + bw / 2}" y="${by + 25}" class="b-saytext">${esc(text)}</text></g>`;
      if (ms >= 60) this.play(this.sayEl.firstChild, ['scale(.3)', 'scale(1.1)', 'scale(1)'], Math.min(320, ms * 0.7));
    }
  }
  window.Board = Board; window.esc = esc;
})();
