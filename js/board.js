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
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  class Board {
    /** props: 문제마다 바꿔 쓰는 그림. 예: { item: 'flower', goal: 'sign' } (js/art.js의 PROPS) */
    constructor(el, storyId, props) {
      this.el = el; this.art = Object.assign({}, ART[storyId] || ART.forest);
      Object.keys(props || {}).forEach((k) => { this.art[k] = PROPS[props[k]]; });
      this.floor = FLOOR[storyId] || FLOOR.forest;
    }

    /** 처음 모습 그리기 */
    load(world, label) {
      const w = this.info = world.info;
      const at = (x, y) => `translate(${(x - 1) * S} ${(w.rows - y) * S})`;
      this.at = at;
      const put = (k, body) => { const [x, y] = k.split(',').map(Number); return `<g transform="${at(x, y)}">${body}</g>`; };
      let s = '';
      for (let y = 1; y <= w.rows; y++) for (let x = 1; x <= w.cols; x++) s += `<rect x="${(x - 1) * S}" y="${(w.rows - y) * S}" width="${S + 0.5}" height="${S + 0.5}" fill="${this.floor[(x + y) % 2]}"/>`;
      if (w.goal) s += put(w.goal, this.art.goal);
      w.targets.forEach((k) => { s += put(k, this.art.target); });
      w.walls.forEach((k) => { s += put(k, w.actors[k] ? FACES[w.actors[k]] : this.art.wall); });
      Object.keys(w.values).forEach((k) => { s += put(k, `<circle cx="32" cy="32" r="21" fill="#fff" fill-opacity=".85"/><text x="32" y="41" class="b-num">${esc(w.values[k])}</text>`); });
      s += '<g class="b-items"></g><g class="b-hero"><g class="b-turn">' + this.art.hero + '</g></g><g class="b-say"></g>';
      this.el.innerHTML = `<svg viewBox="0 0 ${w.cols * S} ${w.rows * S}" role="img" aria-label="${esc(label || '격자 세계')}" style="aspect-ratio:${w.cols}/${w.rows}">${s}</svg>`;
      this.items = this.el.querySelector('.b-items'); this.hero = this.el.querySelector('.b-hero');
      this.turn = this.el.querySelector('.b-turn'); this.sayEl = this.el.querySelector('.b-say');
      this.angle = null; this.lastItems = null;
      this.show(world.frames[0], 0);
    }
    /** 실행 기록의 한 장면 보여 주기 */
    show(f, ms) {
      const w = this.info;
      if (this.lastItems !== f.items) {
        this.lastItems = f.items;
        this.items.innerHTML = Object.keys(f.items).map((k) => {
          const [x, y] = k.split(',').map(Number), n = f.items[k];
          return `<g transform="${this.at(x, y)}">${this.art.item}${n > 1 ? `<circle cx="50" cy="14" r="12" fill="#1D2B33"/><text x="50" y="20" class="b-count">${n}</text>` : ''}</g>`;
        }).join('');
      }
      const want = -90 * f.d;
      if (this.angle === null) this.angle = want;
      else { const diff = ((want - this.angle) % 360 + 540) % 360 - 180; this.angle += diff === -180 ? 180 : diff; }
      const t = `${Math.max(0, ms * 0.8)}ms`;
      this.hero.style.transitionDuration = this.turn.style.transitionDuration = t;
      this.hero.style.transform = `translate(${(f.x - 1) * S}px, ${(w.rows - f.y) * S}px)`;
      this.turn.style.transform = `rotate(${this.angle}deg)`;
      if (!f.say) { this.sayEl.innerHTML = ''; return; }
      const text = f.say.length > 14 ? f.say.slice(0, 13) + '…' : f.say;
      const W = w.cols * S, bw = Math.min(W, text.length * 20 + 28), hx = (f.x - 0.5) * S, hy = (w.rows - f.y) * S;
      const bx = Math.min(Math.max(0, hx - bw / 2), W - bw), by = hy >= 40 ? hy - 38 : hy + S + 2;
      this.sayEl.innerHTML = `<rect x="${bx}" y="${by}" width="${bw}" height="36" rx="8" fill="#1D2B33"/><text x="${bx + bw / 2}" y="${by + 25}" class="b-saytext">${esc(text)}</text>`;
    }
  }
  window.Board = Board; window.esc = esc;
})();
