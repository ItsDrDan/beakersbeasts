/* Beakers & Beasts!  classboss.js: the whole class fights one colossal boss (pixel heroes with gear from the solo game, hero.js, and made-up questions, classq.js).
   v2.0: right answers do the damage and a class d20 adds to it, with a class critical hit. Hearts and saving throws live only on each student's phone.
   class/ = the teacher's projector (host). join/ = a student's phone.
   Phone link: the Final Boss Class Game's finalexam/assets/cgnet.js and its Firebase rules, unchanged: games/<code>/{host, made, pub, players, ans}.
   ?net=local tests everything in one browser. Phones get only a question id and the order of its choices, and read the words from their own
   copy of bank.js, so a room can never put its own text or code on a phone. Nothing is graded, tracked or saved to a report. */
(() => {
'use strict';
const W = window.BB_WORLD, PX = window.BBPX, CQ = window.BBCQ, HR = window.BBHERO, BANK = window.BB_BANK.mc, P = new URLSearchParams(location.search), HOST = document.body.classList.contains('host'), root = document.getElementById('cb');
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LET = 'ABCD', LINK = '../../finalexam/assets/', LOCAL = P.get('net') === 'local', RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FAST = P.has('fast');
const NEED = 60, STR = 70 /* boss strength for each question: 60% right plus an average d20 */, critAt = pct => pct >= 90 ? 16 : pct >= 80 ? 18 : pct >= 50 ? 20 : 99, LS = 'itsdrdan-bb-classboss', wait = ms => new Promise(r => setTimeout(r, FAST ? 10 : ms));
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const BY = {}; for (let c = 1; c <= 14; c++) BANK[c].forEach(q => { BY[q.id] = q; q.ch = c; });
const ask4 = id => typeof id === 'string' ? BY[id] || CQ.make(id) : null;   /* a bank question, or one built from its id */
const loaded = {}, load = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error(src)); }; document.head.appendChild(s); }));
const openNet = () => load(LINK + 'cgnet.js').then(() => CGNET.open());
const badName = n => window.cgBadName ? cgBadName(n) : false;

const BOSS = [null,
  { n: 'Titan Tallywick', t: 'The Clockwork Colossus', ch: [1, 2, 3], in: 'I have measured your whole class. You are all very small.', hit: 'My gears! You counted correctly!', out: 'Every measure checked. I yield, tiny scholars.', win: 'Still too small. Come back sharper!' },
  { n: 'Gigalattice', t: 'The Crystal Giant', ch: [4, 5, 6], in: 'My bonds have held for a million years.', hit: 'You found a weak bond!', out: 'Unbonded at last. That feels lighter.', win: 'Not one crack. My bonds hold!' },
  { n: 'Old Thunderbelly', t: 'The Weather Whale', ch: [7, 8, 9], in: 'I melt, I boil, I rain. Can you keep up?', hit: 'You let the pressure out of me!', out: 'The storm is over. Enjoy the sunshine.', win: 'The storm rolls on. See you next time!' },
  { n: 'Mount Grumblecinder', t: 'The Volcano That Walks', ch: [10, 11], in: 'I turn everything into products. You are next!', hit: 'Balanced AND correct? Ouch!', out: 'My fire is out of reactants. Well done.', win: 'Still burning. Check your ratios!' },
  { n: 'Queen Emberwing', t: 'Moth of the Glowing Deep', ch: [12, 13, 14], in: 'My light outlasts every class that comes down here.', hit: 'You dimmed my wing!', out: 'My last half-life. Good night, bright ones.', win: 'I still glow. Study, and return.' },
  { n: 'Finalis', t: 'The Mountain Dragon of All 14 Chapters', ch: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], in: 'You woke me. I hope you remember the whole course.', hit: 'You remembered THAT?', out: 'A class that knows it all. I bow to you.', win: 'I will be here on exam day. Practice!' }];
const optsOf = (q, o) => o.map(i => q.c[i]);
const orderOf = q => { const o = q.c.map((_, i) => i); if (q.c.some(c => /\b(above|both|neither)\b/i.test(c))) return o; for (let i = o.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

if (HOST) host(); else phone();

/* =============== the projector =============== */
function host() {
  let net = null, B = null, tick = 0, offA = null, offP = null, players = {}, snd = !P.has('mute'), AC = null, busy = false;
  const S = Object.assign({ boss: 1, ch: [1, 2, 3], n: 6, sec: 60, calc: 1 }, (ls(LS + '-set') || {}));
  if (!BOSS[S.boss]) S.boss = 1; S.ch = (Array.isArray(S.ch) ? S.ch : []).filter(c => BANK[c]); if (!S.ch.length) S.ch = BOSS[S.boss].ch.slice();
  root.innerHTML = '<div id="sky"><div id="mon"></div><div id="dim"></div></div><div id="army" aria-hidden="true"></div><div id="fx" aria-hidden="true"></div><div id="ui"></div><div id="live" class="vh" aria-live="polite"></div>';
  const say = t => { $('live').textContent = String(t).replace(/<[^>]+>/g, ' '); };
  const pub = p => { if (net && B) net.set(`games/${B.code}/pub`, p).catch(() => note('📡 The class link dropped. It reconnects by itself.')); };
  const keep = () => { if (B) ls(LS + '-live', { code: B.code, uid: net.uid, t: Date.now(), g: B.g || null }); };
  const here = () => Object.values(players).filter(p => p && p.name && p.on !== false).length;
  const joinURL = c => location.href.split(/[?#]/)[0].replace(/class\/?(index\.html)?$/, 'join/') + '?c=' + c + (LOCAL ? '&net=local' : '');
  function note(t) { let e = $('note'); if (!e) { e = document.createElement('div'); e.id = 'note'; document.body.appendChild(e); } e.textContent = t; e.className = 'on'; clearTimeout(note.t); note.t = setTimeout(() => { e.className = ''; }, 4500); }
  function scene(i, cls) { const m = $('mon'); m.dataset.b = i; m.style.backgroundImage = `url(../assets/art/colossus-${i}.webp), url(../assets/art/floor-${Math.min(i, 5)}.webp)`; $('sky').className = cls || ''; army(); }
  /* the class stands in front of the boss. Nobody is marked right or wrong up here: everyone hops on every hit */
  const heroes = () => Object.keys(players).filter(u => players[u] && players[u].name && players[u].on !== false && PX.ok(players[u].m)).sort().map(u => [players[u].m, HR.clean(players[u].tv)]);
  function army() { const e = $('army'), L = heroes(), k = L.join(';'); if (!e || e.dataset.k === k) return; e.dataset.k = k; e.style.setProperty('--n', L.length <= 8 ? 1 : L.length <= 20 ? .74 : L.length <= 40 ? .56 : .44); e.innerHTML = L.map(([m, g], i) => PX.img(m, '', 0, g).replace('<img ', `<img style="--d:${(i * 37 % 10) / 10}s" `)).join(''); }
  const troops = () => { const n = {}; heroes().forEach(([m]) => { const c = Math.floor(m / 12); n[c] = (n[c] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a]).map(c => `${n[c]} ${n[c] === 1 ? PX.CLASSES[c].n.toLowerCase() : PX.CLASSES[c].p}`).map(x => `<span>${x}</span>`).join(' · '); };
  const hop = () => { if (RM || FAST) return; $('army').querySelectorAll('img').forEach(i => i.animate([{ transform: 'none' }, { transform: 'translateY(-55%)', easing: 'ease-in' }, { transform: 'none' }], { duration: 420, delay: Math.random() * 260, iterations: 2, easing: 'ease-out' })); };
  function noise(kind) {
    if (!snd) return; try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const t = AC.currentTime;
      const tone = (f, f2, at, d, g, ty) => { const o = AC.createOscillator(), v = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f2, t + at + d); v.gain.setValueAtTime(.0001, t + at); v.gain.exponentialRampToValueAtTime(g, t + at + d * .2); v.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(v); v.connect(AC.destination); o.start(t + at); o.stop(t + at + d + .05); };
      if (kind === 'roar') { tone(95, 38, 0, 1.7, .22, 'sawtooth'); tone(71, 30, .05, 1.8, .2, 'square'); tone(48, 26, 0, 2, .25, 'sine'); }
      if (kind === 'hit') { tone(170, 45, 0, .35, .25, 'sawtooth'); tone(60, 30, .05, .6, .3, 'sine'); }
      if (kind === 'roll') [0, .13, .27, .43, .62].forEach((at, k) => tone(900 - 90 * k, 420, at, .06, .12, 'square'));
      if (kind === 'crit') { tone(170, 40, 0, .5, .28, 'sawtooth'); [659, 880, 1175, 1568].forEach((f, k) => tone(f, f, .05 + k * .09, .5, .13, 'triangle')); }
      if (kind === 'ask') { tone(523, 523, 0, .16, .1, 'triangle'); tone(784, 784, .14, .3, .1, 'triangle'); }
      if (kind === 'win') [523, 659, 784, 1047].forEach((f, k) => tone(f, f, k * .16, .5, .14, 'triangle'));
    } catch (e) {} }
  const shake = big => { if (!RM && !FAST) $('sky').animate([0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ transform: `translate(${(k % 2 ? 1 : -1) * (big ? 16 : 9) * (1 - k / 8)}px,${(k % 3 - 1) * (big ? 12 : 7) * (1 - k / 8)}px)` })).concat({ transform: 'none' }), { duration: big ? 900 : 480 }); };

  /* ---------- setup ---------- */
  function setup() {
    clearInterval(tick); scene(S.boss, 'far'); const old = !B && ls(LS + '-live');
    const back = old && old.g && !old.g.over && Date.now() - old.t < 108e5;
    $('ui').innerHTML = `<div class="wide"><section class="panelx setupx"><p class="kick">Beakers &amp; Beasts!</p><h1>Class Boss</h1><p class="lead">One colossal monster against your whole class. Students answer on their phones, and every right answer is a hit. Then the class rolls a die for extra damage.</p>
      ${back ? `<div class="resume"><b>You have a battle in progress: room ${esc(old.code)}.</b><button type="button" class="dd-btn-quiet" id="resume">Go back to it</button></div>` : ''}
      <h2>Pick the colossus</h2><div class="bosses" role="group" aria-label="Pick the colossus">${BOSS.map((b, i) => b ? `<button type="button" data-boss="${i}" aria-pressed="${i === S.boss}" style="background-image:url(../assets/art/colossus-${i}.webp)"><b>${b.n}</b><small>Ch ${b.ch[0]} to ${b.ch[b.ch.length - 1]}</small></button>` : '').join('')}</div>
      <h2>Chapters</h2><div class="chips" role="group" aria-label="Chapters">${Object.keys(BANK).map(c => `<button type="button" data-ch="${c}" aria-pressed="${S.ch.includes(+c)}" title="${esc(W.CH[c])}">${c}</button>`).join('')}</div><p class="note" id="chNote"></p>
      <div class="two"><div><h2>Questions</h2><div class="chips" role="group" aria-label="Questions">${[4, 6, 8, 12].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === S.n}">${n}</button>`).join('')}</div></div>
      <div><h2>Time for each</h2><div class="chips" role="group" aria-label="Time for each question">${[[30, '30 s'], [60, '60 s'], [90, '90 s'], [0, 'No timer']].map(n => `<button type="button" data-sec="${n[0]}" aria-pressed="${n[0] === S.sec}">${n[1]}</button>`).join('')}</div></div>
      <div><h2>Calculations</h2><div class="chips" role="group" aria-label="Calculations">${[[1, 'Yes'], [0, 'No']].map(n => `<button type="button" data-calc="${n[0]}" aria-pressed="${n[0] === S.calc}">${n[1]}</button>`).join('')}</div></div></div>
      <button type="button" class="dd-btn bigb" id="open">${B ? 'Same phones: start the battle →' : 'Open the room →'}</button>${B ? '<button type="button" class="dd-btn-quiet bigb" id="close">Close the room</button>' : ''}
      <p class="note">The boss has enough strength that the class wins by getting about ${NEED}% right overall. The d20 adds 1 to 20 damage, and the more of the class that is right, the better the chance of a class critical hit. Three misses give a student a saving throw, which only that student sees.${S.calc && S.sec ? ' Calculation questions get 30 more seconds.' : ''} Nothing is graded, and no scores are saved.</p></section></div>`;
    const redo = () => { ls(LS + '-set', S); const y = $('ui').scrollTop; setup(); $('ui').scrollTop = y; };
    root.querySelectorAll('[data-boss]').forEach(b => b.onclick = () => { S.boss = +b.dataset.boss; S.ch = BOSS[S.boss].ch.slice(); redo(); });
    root.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const c = +b.dataset.ch; S.ch = S.ch.includes(c) ? S.ch.filter(x => x !== c) : S.ch.concat(c).sort((a, z) => a - z); redo(); });
    root.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { S.n = +b.dataset.n; redo(); }); root.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { S.sec = +b.dataset.sec; redo(); }); root.querySelectorAll('[data-calc]').forEach(b => b.onclick = () => { S.calc = +b.dataset.calc; redo(); });
    $('chNote').textContent = S.ch.length ? S.ch.length === 14 ? 'All 14 chapters' : S.ch.map(c => W.CH[c]).join(' · ') : 'Pick at least one chapter.'; $('open').disabled = !S.ch.length;
    $('open').onclick = () => B ? begin() : open(); if ($('close')) $('close').onclick = close; if ($('resume')) $('resume').onclick = () => resume(old);
  }
  async function connect() { try { net = net || await openNet(); load(LINK + 'namefilter.js').then(who, () => {}); return true; } catch (e) { note('📡 Could not reach the class link. Check the internet and try again.'); return false; } }
  function watch() { if (offP) offP(); offP = net.on(`games/${B.code}/players`, v => { players = v || {}; who(); }); }
  async function open() {
    if (busy) return; busy = true; $('open').textContent = 'Opening the room…'; if (!await connect()) { busy = false; return setup(); }
    const old = ls(LS + '-live'); if (old && old.uid === net.uid) net.remove('games/' + old.code).catch(() => {});   /* tidy up a room that was never closed */
    const code = CGNET.code(5); try { await net.set('games/' + code, { host: net.uid, made: CGNET.TS, pub: { phase: 'lobby', src: 'beakersbeasts', boss: S.boss } }); } catch (e) { busy = false; note('📡 Could not open a room. Try again.'); return setup(); }
    busy = false; B = { code, round: 0 }; keep(); watch(); lobby();
  }
  async function resume(old) { if (!await connect()) return; if (old.uid !== net.uid) { ls(LS + '-live', null); note('That room has closed.'); return setup(); } B = { code: old.code, g: old.g, round: old.g.round }; watch(); between(); }
  async function close() { pub({ phase: 'end', closed: 1 }); if (offP) offP(); offP = null; const c = B.code; B = null; players = {}; ls(LS + '-live', null); setup(); await new Promise(r => setTimeout(r, 1500)); net.remove('games/' + c).catch(() => {}); }   /* the nicknames go with it */
  function who() {
    const n = here(), L = Object.entries(players).filter(([, p]) => p && p.name); if ($('count')) $('count').textContent = n; if ($('hereN')) $('hereN').textContent = n; army();
    const e = $('names'); if (!e) return; e.innerHTML = L.length ? L.map(([u, p]) => `<button type="button" data-u="${esc(u)}" class="${p.on === false ? 'off' : ''}" title="Remove this player">${PX.img(p.m, '', 0, HR.clean(p.tv))}${badName(p.name) ? '🙈 Player' : esc(p.name)}</button>`).join('') : '<i>Waiting for the first adventurer…</i>';
    e.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { if (!b.dataset.arm) { b.dataset.arm = 1; b.dataset.t = b.innerHTML; b.textContent = 'Remove?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.innerHTML = b.dataset.t; } }, 3000); } else net.remove(`games/${B.code}/players/${b.dataset.u}`); });
    if ($('fight')) $('fight').disabled = !n;
  }
  function qr(id, url) { load(LINK + 'qrcode.js').then(() => { const e = $(id); if (!e) return; const q = qrcode(0, 'M'); q.addData(url); q.make(); e.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }).catch(() => {}); }
  function lobby() {
    const u = joinURL(B.code), b = BOSS[S.boss]; scene(S.boss, 'far');
    $('ui').innerHTML = `<div class="wide"><section class="panelx lobbyx"><p class="kick">${b.n} is waking up</p><h1>Join on your phone</h1><div class="joinrow"><div id="qr" role="img" aria-label="QR code to join"></div><div><p>Scan the code, or go to</p><p class="url">${esc(u.replace(/^https?:\/\//, '').split('?')[0])}</p><p>and type</p><p class="code">${B.code}</p></div></div>
      <p class="cnt"><b id="count">0</b> in the room</p><div id="names" class="names"></div><button type="button" class="dd-btn bigb" id="fight" disabled>Wake the boss →</button><button type="button" class="dd-btn-quiet bigb" id="close">Close the room</button></section></div>`;
    qr('qr', u); who(); $('fight').onclick = begin; $('close').onclick = close;
  }

  /* ---------- the battle ---------- */
  function draw() {   /* spread over the chapters, and skip questions this computer used lately */
    const seen = new Set(ls(LS + '-seen') || []), sh = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), out = [], by = {}, not = [];
    S.ch.forEach(c => { const L = sh(BANK[c].filter(q => (S.calc || !q.calc) && q.p.replace(/<[^>]+>/g, '').length < 360)); by[c] = L.filter(q => !seen.has(q.id)).concat(L.filter(q => seen.has(q.id))); });
    /* about half come from the bank and half are made up fresh; a battle never uses the same maker twice */
    for (let guard = 0; out.length < S.n && guard < 60; guard++) sh(S.ch).forEach(c => { if (out.length >= S.n) return; const id = Math.random() < .5 || !by[c].length ? CQ.draw(c, { calc: !!S.calc, not }) : null; if (id) { not.push(id.split(':').slice(1, 4).join(':')); out.push(id); } else if (by[c].length) out.push(by[c].shift().id); });
    ls(LS + '-seen', [...seen, ...out.filter(x => BY[x])].slice(-120)); return out;
  }
  async function begin() {
    if (busy) return; busy = true; B.round++; net.remove(`games/${B.code}/ans`).catch(() => {});
    B.g = { round: B.round, boss: S.boss, ch: S.ch.slice(), sec: S.sec, ids: draw(), i: 0, max: STR * S.n, hp: STR * S.n, log: [], over: 0 }; keep();
    const b = BOSS[S.boss], n = here(); pub({ phase: 'intro', boss: S.boss }); $('ui').innerHTML = `<div class="intro"><p class="kick">${n} against one</p><h1>${b.n}</h1><p class="sub">${b.t}</p>${troops() ? `<p class="troops">Your side: ${troops()}</p>` : ''}<p class="speech">“${b.in}”</p><button type="button" class="dd-btn bigb" id="next">Fight →</button></div>`;
    scene(S.boss, 'rise'); say(`${b.n}. ${b.in}`); setTimeout(() => { noise('roar'); shake(true); }, FAST || RM ? 0 : 2600); busy = false; $('next').onclick = ask;
  }
  const bar = () => { const g = B.g, b = BOSS[g.boss], p = Math.round(100 * g.hp / g.max); return `<header class="bossbar"><div class="bb1"><b>${b.n}</b><span>Question ${Math.min(g.i + 1, g.ids.length)} of ${g.ids.length}</span><span>Room <b>${B.code}</b> · <b id="hereN">${here()}</b> here</span><span class="tools"><button type="button" id="mute" aria-label="Sound">${snd ? '🔊' : '🔇'}</button><button type="button" id="full" aria-label="Full screen">⛶</button><button type="button" id="quit" aria-label="End the battle">✕</button></span></div><div class="hp" role="img" aria-label="Boss strength ${g.hp} of ${g.max}"><i id="hpI" style="width:${p}%"></i><em id="hpT">${g.hp} / ${g.max}</em></div></header>`; };
  function tools() {
    $('mute').onclick = () => { snd = !snd; $('mute').textContent = snd ? '🔊' : '🔇'; };
    $('full').onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => note('Press F11 (Windows) or Control + Command + F (Mac) for full screen.')); };
    $('quit').onclick = () => { const q = $('quit'); if (!q.dataset.arm) { q.dataset.arm = 1; q.textContent = 'End?'; setTimeout(() => { if (q.isConnected) { delete q.dataset.arm; q.textContent = '✕'; } }, 3000); } else finish(true); };
  }
  const low = () => B.g.hp / B.g.max <= .35 ? 'fight low' : 'fight';
  function fit() { const c = $('card'); if (!c) return; let f = Math.max(20, Math.min(42, innerWidth / 38)); c.style.setProperty('--f', f + 'px'); while (f > 15 && c.scrollHeight > c.clientHeight + 1) { f -= 1; c.style.setProperty('--f', f + 'px'); } }
  addEventListener('resize', fit);
  function between() { const g = B.g; if (g.over) return over(); scene(g.boss, low()); $('ui').innerHTML = bar() + `<div class="low3"><p class="speech">“${BOSS[g.boss].in}”</p><button type="button" class="dd-btn bigb" id="next">Next question →</button></div>`; tools(); pub({ phase: 'wait' }); $('next').onclick = ask; }
  function ask() { const g = B.g, q = ask4(g.ids[g.i]); g.cur = { id: q.id, o: orderOf(q), v: 1, first: null }; keep(); vote(); }
  function choices(c, r) { const q = ask4(c.id); return optsOf(q, c.o).map((x, k) => `<div class="opt${r ? c.o[k] === q.a ? ' right' : k === r.mw ? ' wrong' : '' : ''}"><i>${LET[k]}</i><span>${x}</span>${r ? `<em>${r.cnt[k]}</em><u style="width:${r.tot ? 100 * r.cnt[k] / r.tot : 0}%"></u>` : ''}</div>`).join(''); }
  function vote() {
    const g = B.g, c = g.cur, q = ask4(c.id); c.ik = `r${g.round}q${g.i + 1}v${c.v}`; c.got = {}; c.closed = false; c.end = g.sec ? net.now() + (g.sec + (q.calc ? 30 : 0)) * 1000 : 0; scene(g.boss, low()); noise('ask');
    const send = () => pub({ phase: 'q', ik: c.ik, id: c.id, o: c.o, end: c.end, v: c.v });
    send(); $('ui').innerHTML = bar() + `<section id="card" class="panelx q17"><p class="kick">${c.v > 1 ? '🗣️ Second vote · ' : ''}Ch ${q.ch} · ${esc(W.CH[q.ch])}</p><div class="stem">${q.p}</div><div class="opts17">${choices(c)}</div><div class="foot17"><span id="stat"></span>${g.sec ? '<button type="button" class="dd-btn-quiet" id="more">+30 s</button>' : ''}<button type="button" class="dd-btn" id="next">Close the vote</button></div></section>`;
    tools(); fit(); say(q.p); if (offA) offA(); offA = net.on(`games/${B.code}/ans/${c.ik}`, v => { if (!c.closed) { c.got = v || {}; stat(); } });
    if ($('more')) $('more').onclick = () => { c.end = Math.max(c.end, net.now()) + 30000; c.all = 0; send(); stat(); }; $('next').onclick = () => shut(); clearInterval(tick); tick = setInterval(stat, 400); stat();
  }
  function stat() {
    const c = B && B.g && B.g.cur; if (!c || c.closed || !$('stat')) return clearInterval(tick); const n = Object.keys(c.got).length, on = Math.max(here(), n), s = c.end ? Math.max(0, Math.ceil((c.end - net.now()) / 1000)) : 0;
    $('stat').innerHTML = `${c.end ? `<b class="${s <= 10 ? 'hot' : ''}">⏱ ${s} s</b> · ` : ''}<b>${n}</b> of ${on} answered`; if (on && n >= on) { c.all = c.all || Date.now(); if (Date.now() - c.all > (FAST ? 300 : 2000)) return shut(); } else c.all = 0; if (c.end && s <= 0) shut();
  }
  function tally(c) { const q = ask4(c.id), cnt = [0, 0, 0, 0]; Object.values(c.got).forEach(v => { if (v && v.a >= 0 && v.a < 4) cnt[v.a]++; }); const tot = cnt.reduce((a, b) => a + b, 0), a = c.o.indexOf(q.a); let mw = -1; cnt.forEach((n, k) => { if (k !== a && n && (mw < 0 || n > cnt[mw])) mw = k; }); return { cnt, tot, a, mw, pct: tot ? Math.round(100 * cnt[a] / tot) : 0 }; }
  /* voting is closed, the answer is still hidden: a class that is split can talk it over and vote once more */
  function shut() {
    const g = B.g, c = g.cur; if (c.closed) return; c.closed = true; clearInterval(tick); if (offA) offA(); offA = null; const r = tally(c); if (c.v > 1 || (r.tot && r.pct >= 80)) return reveal(r); pub({ phase: 'hold', ik: c.ik, id: c.id, o: c.o });
    const f = document.querySelector('.foot17'); if (!r.tot) { f.innerHTML = '<span><b>No answers yet.</b></span><button type="button" class="dd-btn-quiet" id="rev">Show the answer</button><button type="button" class="dd-btn" id="next">Vote again</button>'; $('next').onclick = vote; } else {
      f.innerHTML = `<span><b>${r.pct}%</b> have it right. Which one is it?</span><button type="button" class="${r.pct < 70 ? 'dd-btn-quiet' : 'dd-btn'}" id="rev">Show the answer</button><button type="button" class="${r.pct < 70 ? 'dd-btn' : 'dd-btn-quiet'}" id="talk">🗣️ Talk, then vote again</button>`;
      $('talk').onclick = () => { c.first = r.pct; c.v = 2; pub({ phase: 'talk' }); f.innerHTML = '<span><b>Talk with a neighbor.</b> Convince them, or let them convince you.</span><button type="button" class="dd-btn" id="next">Start the second vote</button>'; $('next').onclick = vote; fit(); };
    } $('rev').onclick = () => reveal(r); fit();
  }
  function reveal(r) {
    const g = B.g, c = g.cur, q = ask4(c.id), b = BOSS[g.boss], roll = r.pct ? window.CBOSS.d20() : 0, crit = roll >= critAt(r.pct), dmg = r.pct + roll * (crit ? 2 : 1); g.hp = Math.max(0, g.hp - dmg); g.log.push({ id: c.id, ch: q.ch, pct: r.pct, roll, first: c.first, tot: r.tot, mw: r.mw < 0 ? -1 : c.o[r.mw] }); g.i++; g.cur = null; const done = g.hp <= 0 || g.i >= g.ids.length; g.over = done ? 1 : 0; keep();
    pub({ phase: 'rev', ik: c.ik, id: c.id, o: c.o, r: { a: r.a, pct: r.pct, n: r.tot, dmg, roll, crit: crit ? 1 : 0, last: done ? 1 : 0 }, hp: g.hp, max: g.max });
    const card = $('card'); card.classList.add('shown'); card.querySelector('.opts17').innerHTML = choices(c, r);
    const w = r.mw >= 0 ? q.w[c.o[r.mw]] : ''; const d = document.createElement('div'); d.className = 'why17'; d.innerHTML = `<p><b>${LET[r.a]} is right: ${r.pct}% of the class${c.first != null ? `, up from ${c.first}%`.replace('up from', r.pct > c.first ? 'up from' : r.pct < c.first ? 'down from' : 'same as') : ''}.</b> ${q.e}</p>${w ? `<p><b>Most picked wrong answer, ${LET[r.mw]}:</b> ${w}</p>` : ''}`; card.insertBefore(d, card.querySelector('.foot17'));
    card.querySelector('.foot17').innerHTML = `<span id="rolled">${roll ? '🎲 The class rolls for damage…' : '<b>No damage.</b> Nobody had it this time.'}</span><button type="button" class="dd-btn" id="next">${done ? g.hp <= 0 ? 'Finish it! →' : 'See how it ends →' : 'Next question →'}</button>`; $('next').onclick = done ? over : ask; fit(); say(`${LET[r.a]} is right. ${r.pct} percent.`); volley(r, dmg, roll, crit);
  }
  /* one glowing flask flies for every right answer */
  async function volley(r, dmg, roll, crit) {
    const g = B.g, n = r.cnt[r.a], card = $('card'), put = () => { if ($('hpI')) { $('hpI').style.width = 100 * g.hp / g.max + '%'; $('hpT').textContent = `${g.hp} / ${g.max}`; } $('sky').className = low(); }; if (!dmg) { put(); return; } const fx = $('fx'), die = document.createElement('div'); fx.innerHTML = ''; die.className = 'die17'; die.innerHTML = PX.die(20, roll); fx.appendChild(die); noise('roll');
    if (!RM && !FAST) { for (let k = 0; k < Math.min(n, 60); k++) { const s = document.createElement('span'); s.className = 'shot'; s.style.setProperty('--h', Math.floor(Math.random() * 360)); fx.appendChild(s); const x0 = innerWidth * (.03 + Math.random() * .3), x1 = innerWidth * (.14 + Math.random() * .24), y1 = innerHeight * (.25 + Math.random() * .3); s.animate([{ transform: `translate(${x0}px,${innerHeight}px) scale(.5)`, opacity: 1 }, { transform: `translate(${(x0 + x1) / 2}px,${y1 - innerHeight * .14}px) scale(1.2)`, opacity: 1, offset: .65 }, { transform: `translate(${x1}px,${y1}px) scale(1.9)`, opacity: 0 }], { duration: 850, delay: 30 * k, easing: 'ease-out', fill: 'both' }).onfinish = () => s.remove(); } } await wait(1300);   /* the die lands, then the hit */
    if (!card.isConnected) return die.remove();   /* the teacher has moved on */
    noise(crit ? 'crit' : 'hit'); shake(crit || dmg >= 80); hop(); put(); const e = document.createElement('b'); e.className = 'dmg' + (crit ? ' crit' : ''); e.innerHTML = (crit ? '<small>Class critical hit!</small>' : '') + '−' + dmg; fx.appendChild(e); if (crit) { die.classList.add('hot'); if (!RM) try { ddParty.celebrate(); } catch (x) {} }
    const t = `${r.pct}% right + ${roll} on the d20${crit ? ' × 2' : ''}`; $('rolled').innerHTML = `<b>${crit ? '💥 Class critical hit! ' : ''}${dmg} damage</b> (${t})${r.pct >= 70 ? ` “${BOSS[g.boss].hit}”` : ''}`; fit(); say(`${crit ? 'Class critical hit. ' : ''}${dmg} damage. ${t}.`); setTimeout(() => { e.remove(); die.remove(); }, crit ? 3200 : 2400);
  }
  const TL = l => { const k = {}; l.forEach(x => { (k[x.ch] = k[x.ch] || []).push(x.pct); }); return Object.keys(k).map(c => [+c, Math.round(k[c].reduce((a, b) => a + b, 0) / k[c].length)]).filter(x => x[1] < 70).sort((a, b) => a[1] - b[1]).slice(0, 3); };
  function finish() { B.g.over = 1; if (offA) offA(); offA = null; clearInterval(tick); if (B.g.cur) B.g.cur.closed = true; over(); }
  function over() {
    const g = B.g, b = BOSS[g.boss], won = g.hp <= 0, weak = TL(g.log), avg = g.log.length ? Math.round(g.log.reduce((a, x) => a + x.pct, 0) / g.log.length) : 0; g.over = 1; keep(); $('fx').innerHTML = ''; pub({ phase: 'end', won: won ? 1 : 0, boss: g.boss, ch: weak.map(x => x[0]) }); scene(g.boss, won ? 'fall' : 'fight'); if (won) { noise('win'); hop(); if (!RM) try { ddParty.big(); ddParty.celebrate(); } catch (e) {} } else { noise('roar'); shake(true); }
    const u = location.href.split(/[?#]/)[0].replace(/class\/?(index\.html)?$/, '') + (weak.length ? '?ch=' + weak.map(x => x[0]).join(',') : '');
    $('ui').innerHTML = `<div class="wide end17"><section class="panelx"><p class="kick">${b.n}</p><h1>${won ? 'The class wins!' : 'It got away!'}</h1><p class="speech">“${won ? b.out : b.win}”</p><p class="lead">${won ? '' : `It had ${g.hp} of ${g.max} strength left. `}The class averaged <b>${avg}%</b> right.</p>
      ${weak.length ? `<h2>Worth another look</h2><ul class="weak">${weak.map(x => `<li><b>Ch ${x[0]}: ${esc(W.CH[x[0]])}</b> ${x[1]}%</li>`).join('')}</ul><div class="joinrow sm"><div id="qr2" role="img" aria-label="QR code for practice"></div><p>Scan to practice ${weak.length > 1 ? 'these chapters' : 'this chapter'} in a dungeon of your own.</p></div>` : ''}
      ${g.log.length ? `<details><summary>Every question (for the teacher)</summary><ol class="log17">${g.log.map(x => { const q = ask4(x.id); return `<li><b>${x.pct}% right</b>${x.first != null ? ` (first vote ${x.first}%)` : ''} · Ch ${x.ch}<div>${q.p}</div><p>Answer: <b>${q.c[q.a]}</b>${x.mw >= 0 ? `<br>Most picked wrong answer: ${q.c[x.mw]}. ${q.w[x.mw]}` : ''}</p></li>`; }).join('')}</ol></details>` : ''}
      <button type="button" class="dd-btn bigb" id="again">Fight another boss, same phones →</button><button type="button" class="dd-btn-quiet bigb" id="close">Close the room</button></section></div>`;
    if (weak.length) qr('qr2', u); $('again').onclick = () => { pub({ phase: 'lobby', src: 'beakersbeasts', boss: S.boss }); setup(); }; $('close').onclick = close; say(won ? 'The class wins' : 'The boss got away');
  }
  /* a clicker or the arrow key presses the filled button */
  addEventListener('keydown', e => { if (e.repeat || e.target.closest('button,summary,input') && e.key === 'Enter') return; if (e.key === 'PageDown' || e.key === 'ArrowRight' || e.key === 'Enter') { const b = root.querySelector('.bossbar ~ * .dd-btn, .intro .dd-btn'); if (b && !b.disabled) { e.preventDefault(); b.click(); } } });
  window.CBOSS = { d20: () => 1 + Math.floor(Math.random() * 20), get B() { return B; }, get players() { return players; }, S, BOSS, draw, ask4 }; setup();
}

/* =============== the phone =============== */
function phone() {
  const code0 = (P.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), PK = 'itsdrdan-bb-join' + (LOCAL ? P.get('pid') || '' : ''); const saved = ls(PK) || {};
  let net = null, code = '', p = null, me = null, seen = false, last = '', offs = [], tick = 0, online = true; const mine = saved.mine || {}; let edit = false; HR.load(LOCAL ? P.get('pid') || '' : '', saved.m);
  const keep = () => ls(PK, { name: saved.name || '', code, mine });
  const shell = h => { if (h !== last) { last = h; root.innerHTML = `<main class="ph">${online ? '' : '<p class="off">📡 Reconnecting…</p>'}${h}</main>`; wire(); } };
  function start(c) { code = c; offs.forEach(f => f()); offs = []; p = me = null; seen = false; if (saved.code !== c) Object.keys(mine).forEach(k => delete mine[k]); saved.code = c; try { P.set('c', c); history.replaceState(null, '', '?' + P); } catch (e) {} /* a reload comes back to this room */ shell('<h1>Class Boss</h1><p>Connecting…</p>');
    openNet().then(n => { net = n; load(LINK + 'namefilter.js').catch(() => {}); offs.push(net.on(`games/${code}/pub`, v => { p = v; seen = true; draw(); }), net.on(`games/${code}/players/${net.uid}`, v => { me = v; draw(); }));
      if (!start.c) { start.c = 1; net.onConn(on => { online = on; last = ''; if (on && me && me.name) net.presence(`games/${code}/players/${net.uid}/on`).catch(() => {}); draw(); }); } }).catch(() => shell('<h1>Class Boss</h1><p>Could not connect. Check your internet, then try again.</p><button type="button" class="dd-btn bigb" id="retry">Try again</button>')); }
  /* hearts live only on this phone, worked out from its own answers in this battle: a miss costs one, and at none left the next question is a saving throw. No answer costs nothing. */
  const ikOf = k => { const x = /^r(\d+)q(\d+)v/.exec(String(k)); return x ? [+x[1], +x[2]] : [0, 0]; };
  function hearts(ik, after) { const [r, q] = ikOf(ik); let h = 3; Object.keys(mine).map(k => [ikOf(k), mine[k].ok]).filter(x => x[1] != null && x[0][0] === r && (x[0][1] < q || after && x[0][1] === q)).sort((a, b) => a[0][1] - b[0][1]).forEach(x => { h = h ? h - (x[1] ? 0 : 1) : x[1] ? 3 : 0; }); return h; }
  const hrow = h => `<span class="hrow" role="img" aria-label="${h} of 3 hearts">${[0, 1, 2].map(i => i < h ? '❤️' : '🤍').join('')}</span>`;
  const myRoll = ik => { let h = 7; for (const c of ik + net.uid) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return 1 + ((h ^ (h >>> 13)) >>> 0) % 20; };   /* the same after a reload */
  const num = x => Math.max(0, Math.round(+x || 0)), okOrder = o => Array.isArray(o) && o.length === 4 && o.slice().sort().join() === '0,1,2,3';
  function draw() {
    if (!net) return; if (!seen) return; const ph = p && String(p.phase), b = p && BOSS[num(p.boss)];
    if (!p || p.src && p.src !== 'beakersbeasts') return codeForm('No class boss with that code right now. Check the big screen.');
    if (ph === 'end') { const L = Object.values(mine), r = L.filter(x => x.ok === 1).length, t = L.filter(x => x.ok != null).length, ch = (Array.isArray(p.ch) ? p.ch : []).map(num).filter(c => W.CH[c]); return shell(`<h1>${p.closed ? 'The room is closed' : p.won ? '🏆 Your class won!' : 'It got away!'}</h1>${b && !p.closed ? `<p class="speech">“${p.won ? b.out : b.win}”</p>` : ''}${t ? `<p class="big">You got <b>${r} of ${t}</b> right.</p>` : ''}<a class="dd-btn bigb" href="../${ch.length ? '?ch=' + ch.join(',') : ''}">${ch.length ? `Practice Ch ${ch.join(', ')} on your own →` : 'Play on your own →'}</a><p class="note">Only you can see your score.</p>`); }
    if (ph !== 'lobby') edit = false; if (!me || !me.name || edit) return shell(`<h1>Class Boss</h1><p>Room <b>${esc(code)}</b></p><label for="nm">Pick a nickname</label><input id="nm" maxlength="16" autocomplete="off" value="${esc(saved.name || '')}" placeholder="Nickname"><p class="err" id="err" role="alert"></p><div id="hero" class="pickx"></div><button type="button" class="dd-btn bigb" id="join">Join the fight →</button><p class="note">Use a nickname, not your full name. It shows on the big screen. Nothing here is graded.</p>`);
    const q = ask4(p.id), o = okOrder(p.o) ? p.o : null, has = q && o;
    if (ph === 'q') { const a = mine[p.ik] ? mine[p.ik].a : null, h = hearts(p.ik); return shell(`${h ? '' : '<p class="save17"><b>🎲 Saving throw!</b> Get this one right and you are back up. Your answer still counts for the class.</p>'}<p class="kick">${hrow(h)} ${num(p.v) > 1 ? '🗣️ Second vote' : 'Your move'}<span id="tm"></span></p><div class="stem">${has ? q.p : 'Read the question on the big screen.'}</div><div class="opts17">${[0, 1, 2, 3].map(k => `<button type="button" class="opt${a === k ? ' sel' : ''}" data-k="${k}" aria-pressed="${a === k}"><i>${LET[k]}</i><span>${has ? q.c[o[k]] : ''}</span></button>`).join('')}</div><p class="note" id="st" aria-live="polite">${a == null ? 'Tap your answer.' : `You picked <b>${LET[a]}</b>. You can change it until the vote closes.`}</p>`); }
    if (ph === 'hold') return shell('<h1>The vote is closed</h1><p class="big">Look at the big screen.</p>');
    if (ph === 'talk') return shell('<h1>🗣️ Talk it over</h1><p class="big">Explain your answer to a neighbor. Then everyone votes again.</p>');
    if (ph === 'rev' && p.r) { const k = num(p.r.a), m = mine[p.ik]; if (m) { m.ok = m.a === k ? 1 : 0; keep(); } const a = m ? m.a : null, won = a === k, h0 = hearts(p.ik), h = hearts(p.ik, 1), d = won ? myRoll(p.ik) : 0, hot = num(p.r.crit) === 1;
      const life = a == null || won && h0 ? '' : won ? '<b>Saving throw made!</b> You are back up with 3 hearts.' : h ? `You lost a heart. ${h} left.` : num(p.r.last) ? 'You are down, but your class fought on.' : `<b>${h0 ? 'You are down!' : 'Still down.'}</b> Your next question is a saving throw. Get it right and you are back up.`;
      return shell(`<h1 class="${won ? 'yes' : ''}">${a == null ? 'No answer this time' : won ? hot ? '💥 Class critical hit!' : '💥 Direct hit!' : 'Not this time'}</h1><p class="life17">${hrow(h)}${life ? `<span>${life}</span>` : ''}</p>${won ? `<p class="roll17">${PX.die(20, d)}<span>You rolled <b>${d}</b>. ${d === 20 ? 'A perfect 20!' : d >= 15 ? 'A mighty swing!' : d >= 6 ? 'A solid swing!' : 'Even a small roll lands when the chemistry is right.'}</span></p>` : ''}${won && PX.ok(me.m) ? `<p class="mehero">${PX.img(me.m, '', 1, HR.clean(me.tv))}<b>${PX.cls(me.m).hit}</b></p>` : ''}${has ? `<div class="stem sm">${q.p}</div><p class="ans">Answer: <b>${LET[k]}</b> ${q.c[o[k]]}</p>${a != null && a !== k ? `<p class="miss"><b>You picked ${LET[a]}:</b> ${q.w[o[a]]}</p>` : ''}<p>${q.e}</p>` : ''}<p class="note">${num(p.r.pct)}% of the class got it${num(p.r.roll) ? `, and the class rolled ${num(p.r.roll)}` : ''}: ${num(p.r.dmg)} damage. The boss has ${num(p.hp)} of ${num(p.max)} strength left.</p>`); }
    shell(`<h1>${ph === 'intro' && b ? `${b.n} is here!` : 'You’re in!'}</h1><p class="big">Watch the big screen.</p>${PX.ok(me.m) ? `<p class="mehero big">${PX.img(me.m, '', 1, HR.clean(me.tv))}<span><b>${esc(me.name)}</b><br>${PX.cls(me.m).n}</span></p>` : `<p class="note">You joined as <b>${esc(me.name)}</b>.</p>`}${ph === 'lobby' || ph === 'intro' ? `<p class="note">${hrow(3)} You start with 3 hearts, and a miss costs one. At zero, your next question is a saving throw: a right answer brings you back. Nobody sits out, and only you see your hearts.</p>` : ''}${ph === 'lobby' ? '<button type="button" class="dd-btn-quiet bigb" id="chg">Change my hero</button>' : ''}`);
  }
  function codeForm(msg) { shell(`<h1>Class Boss</h1><p>${msg || 'Type the room code from the big screen.'}</p><label for="cd">Room code</label><input id="cd" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"><p class="err" id="err" role="alert"></p><button type="button" class="dd-btn bigb" id="goC">Next →</button>`); }
  function wire() {
    if ($('hero')) HR.picker($('hero')); if ($('chg')) $('chg').onclick = () => { edit = true; draw(); };
    const enter = (i, b) => $(i) && $(i).addEventListener('keydown', e => { if (e.key === 'Enter') $(b).click(); }); enter('cd', 'goC'); if ($('nm')) $('nm').addEventListener('keydown', e => { if (e.key === 'Enter') $('nm').blur(); });   /* return closes the keyboard, so the heroes show */ if ($('retry')) $('retry').onclick = () => start(code);
    if ($('goC')) $('goC').onclick = () => { const c = $('cd').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 4) $('err').textContent = 'The code has 5 letters and numbers.'; else { last = ''; start(c); } };
    if ($('join')) $('join').onclick = () => { const n = $('nm').value.trim().slice(0, 16); if (n.length < 2) return void ($('err').textContent = 'Use at least 2 letters.', $('nm').focus()); if (badName(n)) return void ($('err').textContent = 'Please pick a different nickname.', $('nm').focus()); saved.name = n; keep(); const at = `games/${code}/players/${net.uid}`; $('join').disabled = true; net.set(at, { name: n, team: -1, m: HR.H.m, tv: HR.H.g, t: CGNET.TS, on: true }).then(() => { edit = false; draw(); return net.presence(at + '/on'); }).catch(() => { if ($('join')) { $('join').disabled = false; $('err').textContent = 'Could not join. Check the code and try again.'; } }); };
    root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k, ik = p.ik, old = mine[ik]; mine[ik] = { a: k }; keep(); draw(); net.set(`games/${code}/ans/${ik}/${net.uid}`, { a: k, t: CGNET.TS }).catch(() => { if (p && p.ik === ik && p.phase === 'q') { if (old) mine[ik] = old; else delete mine[ik]; keep(); draw(); if ($('st')) $('st').textContent = 'That tap did not go through. Tap again.'; } }); });
    clearInterval(tick); const tm = () => { if ($('tm') && p && p.end && net) $('tm').textContent = ` · ⏱ ${Math.max(0, Math.ceil((+p.end - net.now()) / 1000))} s`; }; if ($('tm')) { tm(); tick = setInterval(tm, 500); }
  }
  window.CBPHONE = { roll: myRoll, get p() { return p; }, get me() { return me; } }; if (code0) start(code0); else codeForm();
}
})();
