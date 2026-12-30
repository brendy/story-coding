/* 별명, 점수, 작성 중인 코드를 이 브라우저(localStorage)에만 저장한다.
 * 온라인 랭킹을 붙이려면 이 파일의 addScore와 ranking만 바꾸면 된다. */
(function () {
  'use strict';
  const KEY = 'story-coding:v1', GUEST = '손님';
  let db = { me: GUEST, users: {}, drafts: {}, lang: 'blocks' };
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* 저장된 값이 없거나 망가짐 */ }
  const SOUND = { fxOn: true, fxVol: 70, musicOn: true, musicVol: 40 };
  db.sound = Object.assign({}, SOUND, db.sound);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } };
  const user = (n) => (db.users['@' + n] = db.users['@' + n] || { scores: {}, hints: {} });
  const better = (a, b) => !b || a.score > b.score || (a.score === b.score && a.lines < b.lines);

  window.Store = {
    GUEST,
    get me() { return db.me; },
    get lang() { return db.lang; }, set lang(v) { db.lang = v; save(); },
    sound: db.sound,
    saveSound: save,
    rename(raw) {
      const name = raw.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 12);
      if (!name) return null;
      if (db.me === GUEST && name !== GUEST && db.users['@' + GUEST]) { // 손님 기록을 새 별명으로 옮긴다
        const g = user(GUEST), u = user(name);
        Object.keys(g.scores).forEach((k) => { if (better(g.scores[k], u.scores[k])) u.scores[k] = g.scores[k]; });
        Object.keys(g.hints).forEach((k) => { u.hints[k] = Math.max(u.hints[k] || 0, g.hints[k]); });
        delete db.users['@' + GUEST];
      }
      db.me = name; save(); return name;
    },
    score: (pid) => user(db.me).scores[pid] || null,
    hints: (pid) => user(db.me).hints[pid] || 0,
    useHint(pid) { const u = user(db.me); u.hints[pid] = (u.hints[pid] || 0) + 1; save(); },
    /** 더 좋은 기록일 때만 바꾼다. 새 기록이면 true */
    addScore(pid, rec) {
      const u = user(db.me);
      if (!better(rec, u.scores[pid])) return false;
      u.scores[pid] = Object.assign({ at: Date.now() }, rec); save(); return true;
    },
    draft: (pid, lang) => db.drafts[pid + ':' + lang],
    setDraft(pid, lang, v) { db.drafts[pid + ':' + lang] = v; save(); },
    /** pid가 없으면 전체 합계, 있으면 그 문제의 순위 */
    ranking(pid) {
      const rows = Object.keys(db.users).map((k) => {
        const s = db.users[k].scores, name = k.slice(1);
        if (pid) return s[pid] ? { name, score: s[pid].score, lines: s[pid].lines, lang: s[pid].lang, at: s[pid].at } : null;
        const v = Object.values(s);
        return v.length ? { name, score: v.reduce((a, x) => a + x.score, 0), solved: v.length, at: Math.max(...v.map((x) => x.at)) } : null;
      }).filter(Boolean);
      const cmp = (a, b) => b.score - a.score || (pid ? a.lines - b.lines : b.solved - a.solved);
      rows.sort((a, b) => cmp(a, b) || a.at - b.at);
      rows.forEach((r, i) => { r.rank = i && cmp(rows[i - 1], r) === 0 ? rows[i - 1].rank : i + 1; });
      return rows;
    },
    clearScores() { db.users = {}; save(); },
  };
})();
