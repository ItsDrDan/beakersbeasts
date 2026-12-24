/* Beakers & Beasts!  classq.js: turns the made-up questions of chem.js into 4-choice questions for the Class Boss (no DOM; tools/check.js tests it).
   An id like g:dial:7:0:48213 is engine : chapter : number : seed. The projector sends only the id, and every phone builds the same question from it.
   BBCQ.make(id) → { id, ch, p, c[4], a, w[4], e, calc } (same shape as bank.js) or null · BBCQ.draw(ch, { calc }) → a new id or null */
(function (root) {
'use strict';
const C = root.BB_CHEM, ID = /^g:(dial|bridge|order|forge|balance):(\d{1,2}):(\d):(\d{1,6})$/, cache = {};
/* number locks that have three real slips, or two and one more below. The others stay in the solo game. */
const DIAL = { 1: [0, 1], 2: [0, 1], 5: [1, 2], 6: [0], 7: [0], 8: [0, 1], 9: [0, 1], 11: [0, 1], 12: [0, 1], 13: [0], 14: [1] };
const text = h => String(h).replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
const num = h => { const t = text(h).replace(/,/g, '').replace(/−/g, '-'), m = /^([\d.]+)(?: × 10\^?(-?\d+|[⁻⁰¹²³⁴-⁹]+))?/.exec(t); if (!m) return NaN; const e = m[2] ? +m[2].replace(/⁻/g, '-').replace(/[⁰¹²³⁴-⁹]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)) : 0; return +m[1] * Math.pow(10, e); };
const list = s => s.map(x => `<span class="nb">${x}</span>`).join(' → ');   /* one item never breaks across lines */

const TURN = {
  dial(q, R, ch, k) {
    const dp = (q.ans.split('.')[1] || '').length, whole = !dp && !q.tol, places = /decimal place/.test(q.prompt) || /pH/.test(q.unit), sf = C.sfOf(q.ans), a = +q.ans;
    const show = v => whole ? (Number.isInteger(v) ? String(v) : null) : places ? v.toFixed(dp) : C.fmt(v, sf);
    const u = q.unit || '', say = t => /^=/.test(u) ? `${/K/.test(u) ? 'K<sub>eq</sub>' : u.slice(1).trim()} = ${t}` : u === '%' ? t + '%' : `${t} ${u}`.trim();
    const bad = q.slips.map(s => [s.v, s.why]), n = text(q.prompt).replace(/−/g, '-');
    if (ch === 2 && k === 1) { const m = [...n.matchAll(/([\d.]+) amu \(([\d.]+)%\)/g)].map(x => [+x[1], +x[2]]); if (m.length === 2) bad.push([(m[0][0] + m[1][0]) / 2, 'That is the plain average. Weight each mass by its percent.'], [m[0][1] > m[1][1] ? m[0][0] : m[1][0], 'That is only the more common isotope. Both isotopes count.']); }
    else if (ch === 11 && k === 0) bad.push([a / 100, 'Multiply by 100 to make it a percent.']);
    else if (ch === 12 && k === 0) { const m = /× 10\^(-?\d+)/.exec(n); if (m) bad.push([-m[1], 'That uses only the exponent. Take the log of the whole number.']); }
    else if (!whole && !places && ch !== 2) bad.push([R() < .5 ? a * 10 : a / 10, 'The digits are right, but the decimal point is one place off.']);
    return { p: q.prompt, ok: say(q.ans), bad: bad.filter(b => b[0] > 0 && show(b[0]) !== null && !C.gradeDial(q, show(b[0]).replace(/ × .*/, '')).ok).map(b => [say(show(b[0])), b[1]]), calc: q.calc !== false };
  },
  /* one wrong plank in the bridge gives a wrong answer, and that plank already has its reason */
  bridge(q, R) {
    const ok = q.gaps.map(g => g.opts.find(o => o.ok)), val = s => s.reduce((v, o) => v * num(o.t) / num(o.b), num(q.start)), sf = C.sfOf(q.ans), unit = q.ans.replace(/^[\d.,]+(?: × 10\S+)?/, '').trim(), show = v => `${C.fmt(v, sf)} ${unit}`;
    if (show(val(ok)) !== q.ans) return null; const bad = [];
    q.gaps.forEach((g, i) => g.opts.forEach(o => { if (!o.ok) { const s = ok.slice(); s[i] = o; bad.push([show(val(s)), o.why, /^Upside/.test(o.why) ? 1 : 0]); } }));
    bad.push([show(val(ok.slice(0, -1))), `That stops too early. Finish the road map: ${q.map}.`, 0]);
    bad.push([show(val(ok) * 10), 'The digits are right, but the decimal point is one place off.', 2]);
    return { p: q.prompt, ok: q.ans, bad: C.shuf(R, bad).sort((x, y) => x[2] - y[2]), calc: true };
  },
  order(q, R) {
    const s = q.items.slice().sort((a, b) => a.v - b.v), h = s.map(x => x.h), sw = i => { const t = h.slice(); [t[i], t[i + 1]] = [t[i + 1], t[i]]; return [list(t), `${h[i]} and ${h[i + 1]} are switched.`]; };
    return { p: q.prompt + ' Which list is right?', ok: list(h), bad: [[list(h.slice().reverse()), 'That list is backward.']].concat(C.shuf(R, h.slice(1).map((_, i) => i)).map(sw)) };
  },
  forge(q, R) {
    const g = q.cat, n = q.an, name = /<b>(.*?)<\/b>/.exec(q.prompt)[1], part = (s, p, k, bare) => k > 1 ? p && !bare ? `(${C.F(s)})<sub>${k}</sub>` : `${C.F(s)}<sub>${k}</sub>` : C.F(s), f = (x, y, bare) => part(g.s, g.poly, x, bare) + part(n.s, n.poly, y, bare), bad = [];
    const why = (x, y) => { const t = g.q * x - n.q * y; return t ? `The charges add up to ${t > 0 ? '+' : '−'}${Math.abs(t)}, not zero.` : 'The charges cancel, but this is not the lowest ratio.'; }, put = (x, y) => { if (x !== q.x || y !== q.y) bad.push([f(x, y), why(x, y)]); };
    if (n.poly && q.y > 1 || g.poly && q.x > 1) { const p = q.y > 1 && n.poly ? n : g; bad.push([f(q.x, q.y, 1), `${C.F(p.s)} needs parentheses, so the subscript counts the whole ion.`]); }
    put(q.y, q.x); put(1, 1); C.shuf(R, [[q.x * 2, q.y * 2], [q.x, q.y + 1], [q.x + 1, q.y]]).forEach(z => put(z[0], z[1]));
    return { p: `What is the formula of <b>${name}</b>?`, ok: f(q.x, q.y), bad };
  },
  balance(q, R) {
    const nL = q.L.length, all = q.L.concat(q.R), eq = c => { const t = all.map((s, i) => (c[i] > 1 ? c[i] + '&nbsp;' : '') + C.F(s)); return t.slice(0, nL).join(' + ') + ' → ' + t.slice(nL).join(' + '); }, bad = [];
    const off = c => { const l = {}, r = {}; all.forEach((s, i) => { const A = C.atoms(s), T = i < nL ? l : r; for (const e in A) T[e] = (T[e] || 0) + A[e] * c[i]; }); const e = Object.keys(l).find(x => l[x] !== r[x]); return e ? `Count ${e}: ${l[e]} on the left and ${r[e]} on the right.` : 'It balances, but these are not the lowest whole numbers.'; };
    const put = c => bad.push([eq(c), off(c)]); if (q.c.some(x => x > 1)) put(q.c.map(() => 1));
    C.shuf(R, q.c.map((_, i) => i)).forEach(i => { const c = q.c.slice(); c[i] += c[i] > 1 && R() < .6 ? -1 : 1; put(c); }); if (Math.max(...q.c) < 4) bad.splice(1, 0, [eq(q.c.map(x => x * 2)), off(q.c.map(x => x * 2))]);
    return { p: 'Which equation is balanced with the lowest whole numbers?', ok: eq(q.c), bad };
  }
};
const allowed = (e, ch, k) => C.G[ch] && C.G[ch][e] && C.G[ch][e][k] && (e !== 'dial' || (DIAL[ch] || []).includes(k)) && (e !== 'order' || ch !== 11);
function build(id) {
  const m = ID.exec(id); if (!m || !allowed(m[1], +m[2], +m[3])) return null; const e = m[1], ch = +m[2], k = +m[3], R = C.rng(C.hash(id)), q = C.make(e, ch, R, k), t = TURN[e](q, R, ch, k); if (!t) return null;
  const seen = new Set([text(t.ok)]), bad = t.bad.filter(b => !seen.has(text(b[0])) && seen.add(text(b[0]))).slice(0, 3); if (bad.length < 3) return null;
  const p = t.p.replace(/\bDial (the|its)\b/g, 'Find $1').replace(/\bdial (the|its)\b/g, 'find $1').replace(/(\d) (?=(°C|K|mg|kg|g|mL|L|M|mol|atm|kJ|J|lb|amu)(?![A-Za-z]))/g, '$1&nbsp;');
  return { id, ch, topic: q.topic, p, c: [t.ok].concat(bad.map(b => b[0])), a: 0, w: [''].concat(bad.map(b => b[1])), e: q.explain, h: q.hint, calc: t.calc ? 1 : 0, made: 1 };
}
const make = id => { id = String(id); if (!ID.test(id)) return null; if (!(id in cache)) { try { cache[id] = build(id); } catch (e) { cache[id] = null; } } return cache[id]; };
/* every maker a chapter has: [engine, number] */
const makers = (ch, o) => ['dial', 'bridge', 'order', 'forge', 'balance'].filter(e => (o && o.calc === false) ? e !== 'dial' && e !== 'bridge' : true).flatMap(e => (C.G[ch][e] || []).map((_, k) => [e, k])).filter(x => allowed(x[0], ch, x[1]));
function draw(ch, o) { const L = makers(ch, o).filter(x => !(o && o.not || []).includes(`${x[0]}:${ch}:${x[1]}`)); if (!L.length) return null; for (let i = 0; i < 40; i++) { const x = L[Math.floor(Math.random() * L.length)], id = `g:${x[0]}:${ch}:${x[1]}:${Math.floor(Math.random() * 1e6)}`, q = make(id); if (q && text(q.p).length < 360) return id; } return null; }
root.BBCQ = { make, draw, makers, text }; if (typeof module !== 'undefined') module.exports = root.BBCQ;
})(typeof window !== 'undefined' ? window : globalThis);
