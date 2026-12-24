/* Beakers & Beasts!  hero.js: the student's pixel hero and the gear it earned in the solo game (looks only, never damage).
   Loaded by the game (home card "My hero") and by the Class Boss pages. Saved on this device in itsdrdan-bb-hero:
   m = the hero (pixels.js, 0 to 95), g = gear worn, x = gear brought from another device, s = gear already announced.
   A gear set is one number, one bit per piece (0 to 255). The Class Boss sends it as the player's "tv", which the Firebase rules already allow (0 to 1000).
   A hero code (4 letters or numbers) carries the hero and its gear to another device. It holds no name and no scores. */
window.BBHERO = (() => {
'use strict';
const PX = window.BBPX, SAVE = 'itsdrdan-beakersbeasts'; let KEY = 'itsdrdan-bb-hero';
const n = o => Object.keys(o || {}).length;
const GEAR = [
  { n: 'Red Cape', how: 'Tame your first beast.', got: J => n(J.beasts) >= 1 },
  { n: 'Slime Pal', how: 'Beat the Floor 1 boss (Ch 1 to 3).', got: J => (J.bosses || {})[1] },
  { n: 'Golden Tools', how: 'Beat the Floor 2 boss (Ch 4 to 6).', got: J => (J.bosses || {})[2] },
  { n: 'Star Sparkles', how: 'Beat the Floor 3 boss (Ch 7 to 9).', got: J => (J.bosses || {})[3] },
  { n: 'Crown', how: 'Beat the Floor 4 boss (Ch 10 and 11).', got: J => (J.bosses || {})[4] },
  { n: 'Ember Wings', how: 'Beat the Floor 5 boss (Ch 12 to 14).', got: J => (J.bosses || {})[5] },
  { n: 'Owl Pal', how: 'Raise 3 beasts to Bronze in rematches.', got: J => Object.values(J.back || {}).filter(b => b && b[0] >= 1).length >= 3 },
  { n: 'Golden Glow', how: 'Get 12 of 14 on the final exam Trial.', got: J => (J.trial || 0) >= 12 }];
const CLASH = [[0, 5], [1, 6]];   /* one thing on the back, one pal */
const get = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const byte = v => Number.isInteger(v) && v >= 0 && v < 256 ? v : 0, has = (g, i) => (g >> i) & 1;
const clean = g => { g = byte(g); CLASH.forEach(([a, b]) => { if (has(g, a) && has(g, b)) g &= ~(1 << a); }); return g; };
let H = null;
function load(suffix, old) { if (suffix != null) KEY = 'itsdrdan-bb-hero' + suffix; const s = get(KEY); H = { m: PX.ok(s.m) ? s.m : PX.ok(old) ? old : PX.random(), g: byte(s.g), x: byte(s.x), s: byte(s.s) }; H.g = clean(H.g & owned()); return H; }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch (e) {} };
function owned() { const J = get(SAVE); return GEAR.reduce((v, x, i) => { let ok = false; try { ok = x.got(J); } catch (e) {} return ok ? v | 1 << i : v; }, H ? H.x : 0); }
const wear = i => { CLASH.forEach(c => { if (c.includes(i)) H.g &= ~(1 << c[0] | 1 << c[1]); }); H.g |= 1 << i; };
/* gear earned since the last look: it goes on by itself if its place is free */
function fresh() { if (!H) load(); const o = owned(), L = GEAR.map((_, i) => i).filter(i => has(o, i) && !has(H.s, i)); if (L.length) { L.forEach(i => { if (!CLASH.some(c => c.includes(i) && (has(H.g, c[0]) || has(H.g, c[1])))) wear(i); }); H.s |= o; keep(); } return L; }

/* hero codes: no vowels, 0, 1 or O, so they are easy to read aloud and spell nothing */
const AB = 'BCDFGHJKLMNPQRSTVWXZ23456789', MIX = 200003, MOD = 614656;   /* 28^4; MIX has no factor 2 or 7, so mixing can be undone */
const UNMIX = (() => { let a = MIX, b = MOD, x = 1, y = 0; while (b) { const q = Math.floor(a / b); [a, b] = [b, a - q * b]; [x, y] = [y, x - q * y]; } return ((x % MOD) + MOD) % MOD; })();
const mul = (a, b) => Number(BigInt(a) * BigInt(b) % BigInt(MOD));
function code(m, g) { const v = m * 256 + g; let k = mul(v * 24 + v % 23, MIX), s = ''; for (let i = 0; i < 4; i++) { s = AB[k % 28] + s; k = Math.floor(k / 28); } return s; }
function read(t) { t = String(t).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (t.length !== 4) return null; let k = 0; for (const c of t) { const i = AB.indexOf(c); if (i < 0) return null; k = k * 28 + i; } k = mul(k, UNMIX); const v = Math.floor(k / 24); return k % 24 === v % 23 && v < PX.COUNT * 256 ? { m: Math.floor(v / 256), g: v % 256 } : null; }
function bring(t) { const r = read(t); if (!r) return false; H.m = r.m; H.x |= r.g; H.s |= r.g; H.g = 0; GEAR.forEach((_, i) => { if (has(r.g, i)) wear(i); }); H.g = clean(H.g); keep(); return true; }

const shown = () => PX.img(H.m, 'xl', 1, H.g), press = x => `aria-pressed="${!!x}"`;
const look = () => { const [c, l, t] = PX.parts(H.m); return `<p class="lab">Pick your class</p><div class="hcls" role="group" aria-label="Class">${PX.CLASSES.map((x, i) => `<button type="button" data-h="${PX.make(i, l, t)}" id="hc${i}" ${press(i === c)}>${PX.img(PX.make(i, l, t), '', 1)}<span>${x.n}</span></button>`).join('')}</div>
  <p class="lab">Pick your look</p><div class="hlook" role="group" aria-label="Hair length">${PX.LOOKS.map((x, i) => `<button type="button" data-h="${PX.make(c, i, t)}" id="hl${i}" ${press(i === l)}>${PX.img(PX.make(c, i, t), '', 1)}<span>${x}</span></button>`).join('')}</div>
  <div class="htone" role="group" aria-label="Skin and hair color">${PX.TONES.map((x, i) => `<button type="button" data-h="${PX.make(c, l, i)}" id="ht${i}" aria-label="Colors ${i + 1} of ${PX.TONES.length}" ${press(i === t)}><i style="background:linear-gradient(135deg,${x[1]} 50%,${x[0]} 50%)"></i></button>`).join('')}</div>`; };
const gears = (all, isNew) => { const o = owned(); return `<div class="hgear" role="group" aria-label="Hero gear">${GEAR.map((x, i) => has(o, i) ? `<button type="button" data-w="${i}" id="hg${i}" ${press(has(H.g, i))}>${PX.img(H.m, '', 1, 1 << i)}<span>${x.n}</span>${isNew.includes(i) ? '<em>New!</em>' : ''}</button>` : all ? `<button type="button" class="shut" data-w="${i}" id="hg${i}">${PX.img(H.m, '', 1, 1 << i)}<span>🔒 ${x.n}</span></button>` : '').join('')}</div>`; };
function wire(e, again) {
  const go = id => { keep(); again(); const b = e.querySelector('#' + id); if (b) b.focus({ preventScroll: true }); };
  e.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { H.m = +b.dataset.h; go(b.id); });
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const i = +b.dataset.w; if (!has(owned(), i)) { const s = e.querySelector('.hsay'); if (s) s.innerHTML = `<b>${GEAR[i].n}:</b> ${GEAR[i].how}`; return; } if (has(H.g, i)) H.g &= ~(1 << i); else wear(i); go(b.id); });
  const d = e.querySelector('#dice'); if (d) d.onclick = () => { const c = PX.parts(H.m)[0]; do H.m = PX.random(); while (PX.parts(H.m)[0] === c); go('dice'); };
}
/* the join page */
function picker(e, msg) {
  if (!H) load(); fresh(); const o = owned();
  e.innerHTML = `<div class="hrow">${shown()}<div><b class="hn">${PX.cls(H.m).n}</b><button type="button" class="dd-btn-quiet" id="dice">🎲 Surprise me</button></div></div>${look()}
    ${o ? `<p class="lab">Your gear</p>${gears(false, [])}` : ''}<details class="hcode"${msg ? ' open' : ''}><summary>Have a hero code?</summary><p class="hnote">Play Beakers &amp; Beasts! on your own to earn gear. If you play on another device, copy the code from <b>My hero</b> there.</p><div class="hcin"><input id="hcd" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Hero code" placeholder="Hero code"><button type="button" class="dd-btn-quiet" id="hcGo">Use it</button></div><p class="hsay" role="status">${msg || ''}</p></details>`;
  wire(e, () => picker(e)); const use = () => { const t = e.querySelector('#hcd').value; if (bring(t)) picker(e, '✔ Your hero is here!'); else e.querySelector('.hsay').textContent = 'That code does not match a hero. Check the 4 letters and numbers.'; };
  const d = e.querySelector('.hcode'), free = () => document.body.classList.toggle('coding', d.open); d.ontoggle = free; free();   /* the sticky Join button must not cover the code box */
  e.querySelector('#hcGo').onclick = use; e.querySelector('#hcd').onkeydown = k => { if (k.key === 'Enter') use(); };
}
/* the home page of the game */
let open = false, news = [];
function card(e) {
  if (!H) load(); news = news.concat(fresh()); keep(); const o = owned(), k = GEAR.filter((_, i) => has(o, i)).length, nx = GEAR.find((_, i) => !has(o, i));
  e.innerHTML = `<h2>🛡️ My hero</h2><div class="hrow">${shown()}<div><b class="hn">${PX.cls(H.m).n}</b><p class="note">This is you in the Class Boss army. Gear changes how you look, not how hard you hit.</p></div></div><p class="lab">Gear: ${k} of ${GEAR.length}</p>${gears(true, news)}<p class="hsay" role="status">${nx ? `<b>Next, ${nx.n}:</b> ${nx.how}` : 'You have every piece. Wear what you like!'}</p>
    <details class="hlk"${open ? ' open' : ''}><summary>Change my look</summary>${look()}</details><p class="hnote">Joining class on another device? Your hero code is <b class="hc4">${code(H.m, o)}</b></p>`;
  e.querySelector('.hlk').ontoggle = x => { open = x.target.open; }; wire(e, () => card(e));
}
const erase = () => { try { localStorage.removeItem(KEY); } catch (e) {} H = null; news = []; };
return { GEAR, load, get H() { return H; }, owned, clean, fresh, code, read, bring, picker, card, erase, shown };
})();
