#!/usr/bin/env node
/* Beakers & Beasts!: writes assets/bank.js, the offline copy the game starts with.
   Usage: ~/.local/node/bin/node tools/build-bank.js
   1. up to 22 multiple-choice items per CHEM 3A chapter from questionbank/bank/final-exam-3a.json (each with a hint, an explanation and
      a reason for every wrong choice; none that needs a picture). The game loads the full live bank when it can, and always uses this
      copy for the Daily Dungeon so the whole class gets the same questions.
   2. equations to balance from reactionrunner (data.js + extra.js), solved here for the smallest whole numbers.
   3. the first lesson video of each chapter from games/data/hub.js. Same picks every run. */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), GH = path.join(ROOT, '..');
const C = require('../assets/chem.js');
const bank = Object.values(JSON.parse(fs.readFileSync(path.join(GH, 'questionbank/bank/final-exam-3a.json'), 'utf8')));
const { usable, pack } = C;
const mc = {}; let n = 0;
for (let ch = 1; ch <= 14; ch++) {
  const ok = bank.filter(q => usable(q) && q.chapters.includes('3A-' + ch)), by = [1, 2, 3].map(d => ok.filter(q => q.difficulty === d)), take = [];
  while (take.length < 22 && by.some(l => l.length)) for (const l of by) if (l.length && take.length < 22) take.push(l.shift());
  mc[ch] = take.map(pack); n += take.length;
}
/* equations */
const RR = require(path.join(GH, 'reactionrunner/data.js')), RX = require(path.join(GH, 'reactionrunner/extra.js'));
const DATA = RR.RX ? RR : (() => { const g = {}; new Function('g', fs.readFileSync(path.join(GH, 'reactionrunner/data.js'), 'utf8') + ';g.d=RR_DATA')(g); return g.d; })();
function solve(L, Rr) { const sp = L.concat(Rr), a = sp.map(C.atoms), els = [...new Set([].concat(...a.map(Object.keys)))], k = sp.length, c = Array(k).fill(1); let best = null;
  const MAX = 13;
  for (let sum = k; sum <= 40 && !best; sum++) (function go(i, left) { if (best) return; if (i === k - 1) { if (left < 1 || left > MAX) return; c[i] = left; if (els.every(e => a.reduce((s, x, j) => s + (j < L.length ? 1 : -1) * c[j] * (x[e] || 0), 0) === 0)) best = c.slice(); return; } for (let v = 1; v <= Math.min(MAX, left - (k - 1 - i)); v++) { c[i] = v; go(i + 1, left - v); } })(0, sum);
  return best; }
const eq = [], seen = new Set();
for (const s of DATA.RX.concat(RX.RX)) { const [t, l, r] = s.split('|'), L = l.split(' + '), Rr = r.split(' + '), key = l + '>' + r; if (seen.has(key)) continue; seen.add(key); const c = solve(L, Rr); if (!c) { console.log('not solved', key); continue; } if (Math.max(...c) > 9 || c.every(x => x === 1)) continue; eq.push([t, L, Rr, c]); }
global.window = {}; require(path.join(GH, 'games/data/hub.js')); const H = window.HUB_DATA, vid = {};
for (const ch of H.courses.find(c => c.id === '3A').chapters) { const v = (ch.videos || []).map(id => H.videos.find(x => x.id === id)).find(Boolean); if (v && /^\d+$/.test(String(ch.id))) vid[ch.id] = [v.id, v.title]; }
fs.writeFileSync(path.join(ROOT, 'assets/bank.js'), '/* written by tools/build-bank.js; do not edit by hand */\n(function(r){r.BB_BANK=' + JSON.stringify({ mc, eq, vid }).replace(/<\/script/gi, '<\\/script') + ';if(typeof module!=="undefined")module.exports=r.BB_BANK})(typeof window!=="undefined"?window:globalThis);\n');
console.log(n, 'questions,', eq.length, 'equations,', Object.keys(vid).length, 'videos,', (fs.statSync(path.join(ROOT, 'assets/bank.js')).size / 1024).toFixed(0), 'KB');
