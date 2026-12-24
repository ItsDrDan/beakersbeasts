#!/usr/bin/env node
/* Builds vet.html (Dr. Dan's vetting checklist) from the game's own lists.  Run: node tools/make-vet.js   (same layout as limitingfactory/vet.html) */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); global.window = globalThis; require(root + '/assets/chem.js'); require(root + '/assets/world.js');
const C = globalThis.BB_CHEM, W = globalThis.BB_WORLD, esc = s => String(s).replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); let k = 0;
const item = (q, l, n) => `<li><label><input type="checkbox" data-k="${esc(q)}"><span><a href="./?mute=1&amp;preview=1&amp;${q.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${esc(l)}</a>${n ? `<small>${esc(n)}</small>` : ''}</span></label></li>${k++ ? '' : ''}`, sec = (h, L) => `<section><h2>${esc(h)}</h2><ol>${L.join('')}</ol></section>`;
const N = { mc: ['⚔️ Strike', 'question bank'], guard: ['🛡️ Block', ''], taps: ['✨ Shatter', ''], order: ['✨ Chain Spark', ''], dial: ['✨ True Aim', ''], bridge: ['✨ Leap (planks)', ''], forge: ['✨ Forge Bolt', ''], balance: ['✨ Balance Blast', ''] };
const body = [sec('Modes', [item('mode=learn', '🕯️ Apprentice Hall', 'Eight short lessons: see one solved, then try three.'), item('mode=delve', '🏰 Delve', 'Pick a floor or your own chapters, a leader, a companion and a level.'), item('mode=daily', '📅 Daily Dungeon', 'Shorter run. Same map and beasts for everyone today.'), item('mode=mirror', '🪞 Mirror Room', 'Missed questions that are due. With none due, six from the weakest chapters.'), item('mode=trial', '📜 The Trial', 'One question from each chapter, one try, no hints, then a chapter list.')]),
  sec('Floors (starts a run right away)', W.FLOORS.map(f => item(`mode=delve&floor=${f.id}&go`, `${f.id}. ${f.name}`, `Ch ${f.ch.join(', ')}. Boss: ${W.BOSSES[f.boss].n}, ${W.BOSSES[f.boss].t}. Beasts: ${f.ch.map(c => W.BEASTS[c].n).join(', ')}.`))),
  sec('Beast tricks (starts a run with only that beast)', W.TRICKS.map((t, c) => t && item(`mode=delve&ch=${c}&go`, `Ch ${c}. ${W.BEASTS[c].n}: ${t.n}`, t.d)).filter(Boolean)),
  sec('Boss last stands: one linked problem per chapter', W.CH.slice(1).map((t, i) => item(`try=boss:${i + 1}`, `Ch ${i + 1}. ${C.finale(i + 1, Math.random).title}`, C.finale(i + 1, Math.random).steps[0].topic + '. Three steps.'))),
  ...W.CH.slice(1).map((t, i) => sec(`Ch ${i + 1}. ${t}: five questions of each move`, ['mc', 'guard'].concat(C.engines(i + 1).filter(e => e !== 'guard')).map(e => item(`try=${e}:${i + 1}`, N[e][0], e === 'mc' ? 'Question bank' : C.G[i + 1][e].map(g => g[0]).join(' · ')))))].join('\n');
const css = fs.readFileSync(path.join(root, '../limitingfactory/vet.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
fs.writeFileSync(root + '/vet.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Beakers &amp; Beasts! · vetting checklist</title><style>${css}</style></head><body><main><h1>🐉 Beakers &amp; Beasts! · vetting checklist</h1>
<p class="lead">Every mode, floor and question type, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab and do not count in Game Stats.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${body}
<section><h2>Notes</h2><textarea id="notes" aria-label="Notes" placeholder="Anything to change: name, wording, difficulty, art…"></textarea></section><p class="lead">Built from the game’s lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-beakersbeasts-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const bx=[...document.querySelectorAll('input[data-k]')],nt=document.getElementById('notes'),save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}},up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;save();up()}});nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;save()};
document.getElementById('clr').onclick=()=>{const n=s.notes;s={};if(n)s.notes=n;save();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`); console.log('vet.html:', k, 'links');
