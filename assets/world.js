/* Beakers & Beasts!  world.js: the original world (floors, beasts, bosses, heroes, gear, narrator lines). No DOM. */
(function (root) {
const CH = ['', 'Measurement', 'Atoms', 'Electrons and the periodic table', 'Compounds and names', 'Moles and formulas', 'Shapes and forces', 'Phases and heat', 'Gases', 'Solutions', 'Reactions', 'Stoichiometry', 'Acids and bases', 'Equilibrium and rates', 'Nuclear chemistry'];
const FLOORS = [
  { id: 1, name: 'The Measuring Halls', ch: [1, 2, 3], boss: 1, art: 'floor-1', line: 'Every ruler down here lies a little. Read carefully.' },
  { id: 2, name: 'The Bonding Vaults', ch: [4, 5, 6], boss: 2, art: 'floor-2', line: 'Things stick together in these vaults. Mind the spiders.' },
  { id: 3, name: 'The Steamworks', ch: [7, 8, 9], boss: 3, art: 'floor-3', line: 'Ice on the left, steam on the right. Pack for both.' },
  { id: 4, name: 'The Reaction Forge', ch: [10, 11], boss: 4, art: 'floor-4', line: 'What goes into this forge must come out. Count your atoms.' },
  { id: 5, name: 'The Glowing Deep', ch: [12, 13, 14], boss: 5, art: 'floor-5', line: 'It glows, it fizzes, it goes both ways. Stay balanced.' }];
/* one beast per chapter: name, what it says about itself (a true chemistry fact for the Beast Book) */
const BEASTS = [null,
  { n: 'Tickmark Viper', f: 'It measures itself daily. On any tool, read every tick mark, then estimate one more digit.' },
  { n: 'Orbit Moth', f: 'Its core is tiny and heavy, like a nucleus. The number of protons decides which element it is.' },
  { n: 'Prism Bat', f: 'It splits light into colors. Shorter wavelength means higher frequency and higher energy.' },
  { n: 'Charge Crab', f: 'One claw is plus, one is minus. It only relaxes when the total charge is zero.' },
  { n: 'Hoardsnail', f: 'Its sack holds one mole of beads: 6.022 × 10²³ of them. Please don’t spill it.' },
  { n: 'Tetraspider', f: 'Four bonds and no lone pairs point its legs to the corners of a tetrahedron, 109.5° apart.' },
  { n: 'Frostmelt Toad', f: 'While it melts, its temperature holds at 0 °C. All the heat goes into the phase change.' },
  { n: 'Puffwisp', f: 'Squeeze its jar and the pressure climbs. Pressure and volume are inverse.' },
  { n: 'Brinejelly', f: 'It is mostly salt water. Molarity is moles of solute in each liter of solution.' },
  { n: 'Rustfox', f: 'Its armor rusts because iron loses electrons to oxygen. Oxidation is loss.' },
  { n: 'Recipe Golem', f: 'It bakes by the balanced equation, and it stops when one ingredient runs out.' },
  { n: 'Litmus Newt', f: 'Its frill turns red in acid and blue in base.' },
  { n: 'Two-Way Turtle', f: 'Both heads walk at the same speed, so it stays put. At equilibrium the rates are equal.' },
  { n: 'Glowgrub', f: 'Every half-life, half of its glow is gone. After three, one eighth is left.' }];
/* each beast has one trick that fits its chemistry. t = the trick's own notes for this fight; k = 'strike' or 'spell'.
   bonus: extra damage on a first-try hit (shown on the move before you pick) · now: one line under Your move · hit, block, miss: what changes after */
const cap = (n, m) => Math.max(0, Math.min(m, n));
const TRICKS = [null,
  { n: 'Sharp eyes', d: 'It respects careful work. First-try hits do 2 more damage.', bonus: () => 2, now: () => 'First-try hits do +2.' },
  { n: 'Mostly empty space', d: 'Its core is tiny, so Strikes mostly pass through. Spells hit the core: +3.', bonus: (t, k) => k === 'spell' ? 3 : -1, now: () => 'Strikes do −1. Spells do +3.' },
  { n: 'Color shift', d: 'Its glow changes color each turn. Violet light has the most energy: +3 damage.', turn: t => { t.c = t.c == null ? 0 : (t.c + 1) % 3; }, bonus: t => [0, 1, 3][t.c], now: t => ['It glows red: lowest energy, +0.', 'It glows green: more energy, +1.', 'It glows violet: highest energy, +3!'][t.c] },
  { n: 'Opposite charges', d: 'A Strike leaves it positive. A Spell leaves it negative. The opposite hit does +3.', bonus: (t, k) => t.q && t.q !== k ? 3 : 0, hit: (t, k) => { t.q = k; }, now: t => !t.q ? 'It is neutral. Your first hit charges it.' : t.q === 'strike' ? 'It is positive. A Spell does +3.' : 'It is negative. A Strike does +3.' },
  { n: 'Leaky sack', d: 'Every first-try hit spills 3 coins from its sack.', bonus: () => 0, hit: (t, k, first) => first ? { coins: 3, pop: 'Beads spill!' } : null, now: () => 'First-try hits spill 3 coins.' },
  { n: 'Four bonds', d: 'Every right answer cuts one of its four bonds. With all four cut, your next hit does +6.', bonus: t => (t.b || 0) >= 4 ? 6 : 0, hit: t => { t.b = t.b >= 4 ? 0 : (t.b || 0) + 1; }, block: (t, ok) => { if (ok) t.b = cap((t.b || 0) + 1, 4); }, now: t => (t.b || 0) >= 4 ? 'All four bonds are cut. This hit does +6!' : `Bonds left: ${4 - (t.b || 0)} of 4.` },
  { n: 'Melting plateau', d: 'It stops at half health while it melts. All that heat goes into the phase change. After that, hits do +3.', bonus: t => t.m ? 3 : 0, hold: true, now: t => t.m ? 'It has melted. Hits do +3!' : 'It will pause at half health to melt.' },
  { n: 'Under pressure', d: 'Right answers in a row squeeze its jar. Each one adds 1 damage, up to +3. A miss lets the pressure out.', bonus: t => t.p || 0, hit: t => { t.p = cap((t.p || 0) + 1, 3); }, block: (t, ok) => { t.p = ok ? cap((t.p || 0) + 1, 3) : 0; }, miss: t => { t.p = 0; }, now: t => `Pressure: +${t.p || 0} damage.` },
  { n: 'Boil it down', d: 'A Block boils off water, so your next hit does +3. A missed Block dilutes the damage: it heals 2.', bonus: t => t.w ? 3 : 0, hit: t => { t.w = 0; }, block: (t, ok) => { t.w = ok ? 1 : 0; return ok ? null : { heal: 2, pop: 'Diluted! +2' }; }, now: t => t.w ? 'It is concentrated. This hit does +3!' : 'Block its next bolt to boil off water.' },
  { n: 'Rusting armor', d: 'It gives up electrons with every bolt. Each Block flakes off 2 health.', bonus: () => 0, block: (t, ok) => ok ? { dmg: 2, pop: 'Rust flakes off! −2' } : null, now: () => 'Each Block flakes off 2 health.' },
  { n: 'The recipe', d: '2 Blocks + 1 Strike → 1 boom. With two Blocks saved up, a Strike does +6.', bonus: (t, k) => k === 'strike' && (t.b || 0) >= 2 ? 6 : 0, hit: (t, k) => { if (k === 'strike' && t.b >= 2) t.b -= 2; }, block: (t, ok) => { if (ok) t.b = (t.b || 0) + 1; }, now: t => (t.b || 0) >= 2 ? 'Recipe ready. A Strike does +6!' : `Blocks saved: ${t.b || 0} of 2.` },
  { n: 'Litmus frill', d: 'Red frill: it is acidic, and Strikes do +3. Blue frill: it is basic, and Spells do +3.', turn: (t, R) => { t.r = R() < .5; }, bonus: (t, k) => (t.r ? k === 'strike' : k === 'spell') ? 3 : 0, now: t => t.r ? 'Red frill, acidic: Strikes do +3.' : 'Blue frill, basic: Spells do +3.' },
  { n: 'Two-way shift', d: 'Right answers push it right, and misses push it back left. The farther right, the harder you hit: up to +4.', bonus: t => 2 * cap(t.s || 0, 2), hit: t => { t.s = Math.min(2, (t.s || 0) + 1); }, block: (t, ok) => { t.s = Math.max(-2, Math.min(2, (t.s || 0) + (ok ? 1 : -1))); }, miss: t => { t.s = Math.max(-2, (t.s || 0) - 1); }, now: t => { const s = t.s || 0; return s > 0 ? `Shifted right: hits do +${2 * s}.` : s < 0 ? 'Shifted left. A right answer pushes it back.' : 'It is balanced. A right answer shifts it right.'; } },
  { n: 'Half-life', d: 'Every second round, half of its remaining health fades away.', extra: 6, bonus: () => 0, block: t => { t.h = (t.h || 0) + 1; return t.h % 2 ? null : { half: true, pop: 'Half-life!' }; }, now: t => (t.h || 0) % 2 ? 'Half of its health fades after this round.' : 'Its health halves every second round.' }];
const BOSSES = [null,
  { n: 'Lord Miscount', t: 'Keeper of Crooked Rulers', in: 'I have rounded you down to zero!', last: 'You cannot measure me!', out: 'Impossible! I counted twice. Once each time.' },
  { n: 'The Tanglewyrm', t: 'Serpent of Knotted Bonds', in: 'Come closer. I share everything. Mostly electrons.', last: 'My strongest bonds are still whole!', out: 'You untied me. I had forgotten what straight felt like.' },
  { n: 'Old Boilermaw', t: 'The Furnace That Grumbles', in: 'The pressure is rising, and so am I!', last: 'One last head of steam!', out: 'Pssshhhh. Fine. I will simmer.' },
  { n: 'The Slag King', t: 'Ruler of the Runaway Reaction', in: 'Everything burns to a product in the end!', last: 'My forge still burns!', out: 'So the atoms were all still here. Every one of them.' },
  { n: 'The Halflight Queen', t: 'She Who Fades by Halves', in: 'Half of me is gone, and still I am enough for you.', last: 'I always have half left!', out: 'Half again. And half again. Goodnight, little lights.' }];
/* heroes: the leader's perk is always on; each of the others can help once per fight when brought as a companion */
const HEROES = {
  tamsin: { n: 'Tamsin', job: 'Bondsmith', good: 'Bonds and shapes', perk: '+2 hearts', help: 'Brace', helpD: 'The next beast attack can’t hurt you.' },
  osric: { n: 'Osric', job: 'Scalewright', good: 'Measuring and moles', perk: 'You still roll the die after a hint', help: 'Weigh it', helpD: 'Two wrong choices leave your next Strike. No die roll.' },
  pippa: { n: 'Pippa', job: 'Sparkcaller', good: 'Reactions and energy', perk: 'Start every fight with a Spell ready', help: 'Flare', helpD: '+4 damage on your next right answer.' },
  sol: { n: 'Sol', job: 'Brewmage', good: 'Acids and bases', perk: 'Heal 1 heart after every fight', help: 'Tonic', helpD: 'Heal 2 hearts now.' } };
/* gear: slot w = tool (sets the bonus die), a = armor (hearts), c = charm */
const GEAR = {
  rod: { n: 'Oak Stirring Rod', s: 'w', die: 4, r: 0, d: 'Bonus die: d4', i: '🥢' },
  tongs: { n: 'Copper Tongs', s: 'w', die: 6, r: 1, d: 'Bonus die: d6', i: '🔧' },
  burner: { n: 'Bunsen Blade', s: 'w', die: 8, r: 2, d: 'Bonus die: d8', i: '🔥' },
  hammer: { n: 'Catalyst Hammer', s: 'w', die: 10, r: 3, d: 'Bonus die: d10. Speeds things up and is never used up.', i: '🔨' },
  apron: { n: 'Canvas Apron', s: 'a', hp: 1, r: 1, d: '+1 heart', i: '🥼' },
  goggles: { n: 'Splash Goggles', s: 'a', hp: 1, save: 1, r: 2, d: '+1 heart. The first miss in each fight costs no heart.', i: '🥽' },
  gloves: { n: 'Nitrile Gauntlets', s: 'a', hp: 2, r: 2, d: '+2 hearts', i: '🧤' },
  cloak: { n: 'Lead-Lined Cloak', s: 'a', hp: 3, r: 3, d: '+3 hearts. Even gamma rays think twice.', i: '🧥' },
  stirbar: { n: 'Restless Stir Bar', s: 'c', charge: 1, r: 1, d: 'Start each fight with 1 more charge', i: '🧲' },
  ribbon: { n: 'Litmus Ribbon', s: 'c', heal: 1, r: 2, d: 'Heal 1 heart after each fight', i: '🎀' },
  meniscus: { n: 'Lucky Meniscus', s: 'c', luck: 1, r: 1, d: 'Double coins from every die', i: '💧' },
  lantern: { n: 'Neon Lantern', s: 'c', see: 1, r: 1, d: 'See every room on the map', i: '🏮' },
  compass: { n: 'Periodic Compass', s: 'c', weak: 2, r: 2, d: '+2 damage when your attack matches the beast’s chapter', i: '🧭' },
  flask: { n: 'Bottomless Flask', s: 'c', potion: 1, r: 2, d: 'Potions heal 2 more hearts', i: '⚗️' },
  crown: { n: 'Noble Crown', s: 'c', calm: 1, r: 3, d: 'Full outer shell: heal 2 hearts and keep your charge between fights', i: '👑' } };
const SPELLS = { taps: ['Shatter', 'Break the runes that fit the rule'], order: ['Chain Spark', 'Tap the runes in order'], dial: ['True Aim', 'Work it out and dial the number'], bridge: ['Leap Strike', 'Lay planks so the units cancel'], forge: ['Forge Bolt', 'Build a formula from its ions'], balance: ['Balance Blast', 'Balance the equation'] };
const LEVELS = { story: { n: 'Story', hp: 8, rally: 99, d: 'More hearts. The party always gets back up.' }, hero: { n: 'Hero', hp: 6, rally: 2, d: 'The usual adventure. Two second chances.' }, legend: { n: 'Legend', hp: 5, rally: 1, d: 'Harder questions and tougher beasts.' } };
const TITLES = [[0, 'Bottle Washer'], [100, 'Apprentice'], [300, 'Flask Bearer'], [600, 'Rune Reader'], [1000, 'Journeyman'], [1600, 'Beast Tamer'], [2400, 'Alchemist'], [3500, 'Master Alchemist'], [5000, 'Keeper of the Crucible']];
const FOLIO = { win: ['Splendid. I wrote that down in ink.', 'Another page for the Beast Book!', 'Clean work. Label your samples.', 'And that is why we show our steps.'], miss: ['Missed. Read the note, then try the next one.', 'No matter. Mistakes are why pages have margins.', 'I have made a note. It will come back later.'], block: ['Blocked!', 'Not a scratch.', 'Good shield work.'], hurt: ['Ouch. The note says why.', 'That one stung.'] };
const api = { CH, FLOORS, BEASTS, TRICKS, BOSSES, HEROES, GEAR, SPELLS, LEVELS, TITLES, FOLIO,
  /* random map: rooms on a 4 × 4 grid, always connected, boss farthest from the start; every room can be reached without passing the boss */
  makeMap(R, o) { const W = 4, H = 4, C = root.BB_CHEM, types = o.types.slice(), N = types.length + 2, key = (x, y) => y * W + x, xy = k => [k % W, Math.floor(k / W)], nb = k => { const [x, y] = xy(k); return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(p => p[0] >= 0 && p[0] < W && p[1] >= 0 && p[1] < H).map(p => key(p[0], p[1])); };
    const start = key(C.rint(R, 0, W - 1), H - 1), on = [start], ed = []; while (on.length < N) { const a = C.pick(R, on), f = nb(a).filter(k => !on.includes(k)); if (!f.length) continue; const b = C.pick(R, f); on.push(b); ed.push([a, b]); }
    const has = (a, b) => ed.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)); let extra = 0; for (const a of C.shuf(R, on)) for (const b of nb(a)) if (extra < 3 && on.includes(b) && !has(a, b)) { ed.push([a, b]); extra++; break; }
    const dist = { [start]: 0 }, q = [start]; while (q.length) { const a = q.shift(); ed.forEach(e => { const b = e[0] === a ? e[1] : e[1] === a ? e[0] : null; if (b != null && dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } }); }
    const boss = on.slice().sort((a, b) => dist[b] - dist[a] || a - b)[0], rest = C.shuf(R, on.filter(k => k !== start && k !== boss)); let ty = C.shuf(R, types);
    /* a fight is next to the start, so the first move is never a shop or camp only */
    const near = rest.find(k => dist[k] === 1), bi = ty.indexOf('beast'); if (near != null) { const i = rest.indexOf(near); [ty[i], ty[bi]] = [ty[bi], ty[i]]; }
    const rooms = {}; rooms[start] = { t: 'start', done: 1 }; rooms[boss] = { t: 'boss' }; rest.forEach((k, i) => { rooms[k] = { t: ty[i] }; }); const chs = C.shuf(R, o.ch); let ci = 0; Object.keys(rooms).forEach(k => { const r = rooms[k]; if (r.t !== 'start' && r.t !== 'boss') r.ch = chs[ci++ % chs.length]; });
    return { W, H, rooms, ed, start, boss }; } };
root.BB_WORLD = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
