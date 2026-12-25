/* Beakers & Beasts!  pixels.js: tiny pixel heroes for the Class Boss, drawn in code on an 18 × 20 grid (original art).
   One number m (0 to 95) is a whole hero: class × 12 + look × 6 + tone. It is stored in the player's "m", which the Firebase rules already allow (0 to 99). */
window.BBPX = (() => {
'use strict';
const CLASSES = [
  { n: 'Knight', p: 'knights', hit: 'Your sword lands!' }, { n: 'Wizard', p: 'wizards', hit: 'Your spell lands!' }, { n: 'Archer', p: 'archers', hit: 'Your arrow lands!' }, { n: 'Healer', p: 'healers', hit: 'Your beam of light lands!' },
  { n: 'Alchemist', p: 'alchemists', hit: 'Your flask lands!' }, { n: 'Bard', p: 'bards', hit: 'Your loudest chord lands!' }, { n: 'Smith', p: 'smiths', hit: 'Your hammer lands!' }, { n: 'Dragon Tamer', p: 'dragon tamers', hit: 'Your little dragon breathes fire!' }];
const LOOKS = ['Short hair', 'Long hair'], TONES = [['#ffdcc0', '#c8552b'], ['#f6c9a0', '#e8b84a'], ['#e3aa78', '#4a2f2a'], ['#c68650', '#6b3d22'], ['#96592f', '#47302c'], ['#663a22', '#3d3148']], INK = '#1b1226', COUNT = CLASSES.length * 12;
const S1 = '#dfe7f2', S2 = '#a9b6c9', S3 = '#76849b', GOLD = '#ffcf4a', WOOD = '#9a6233', cache = {};
/* g = gear, one bit each: 1 cape, 2 slime, 4 golden tools, 8 stars, 16 crown, 32 wings, 64 owl, 128 golden glow (names and rules in hero.js) */
function draw(m, G) {
  const c = Math.floor(m / 12), look = Math.floor(m / 6) % 2, [skin, hair] = TONES[m % 6], g = {};
  const r = (x, y, w, h, k) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) g[(x + i) + ',' + (y + j)] = k; }, d = (x, y, k) => r(x, y, 1, 1, k);
  const tunic = ['#b9c5d6', '#6a3fc4', '#3f9b4c', '#fff6e2', '#f4f6fb', '#ee7c2b', '#c8442f', '#2f8fa3'][c], shade = ['#8896ac', '#4c2a96', '#2c7439', '#e5d3a8', '#c9d1df', '#c25a16', '#96301f', '#216a7a'][c], robe = c === 1 || c === 3;
  if (G & 1) { r(3, 11, 2, 7, '#d8343f'); r(13, 11, 2, 7, '#a8232d'); }
  if (G & 32) [[0, 1], [17, -1]].forEach(([a, s]) => { const w = (x, y, h, k) => r(a + s * x, y, 1, h, k); w(0, 7, 4, '#ffd24a'); w(1, 8, 6, '#ff9d4a'); w(2, 9, 6, '#ef5b3a'); w(3, 10, 4, '#c8371f'); });
  if (look) { r(3, 6, 12, 7, hair); }                                  /* long hair falls behind the shoulders */
  if (robe) { r(6, 11, 6, 3, tunic); r(5, 14, 8, 4, tunic); r(11, 11, 1, 7, shade); r(12, 14, 1, 4, shade); r(5, 17, 8, 1, GOLD); } else { r(6, 11, 6, 4, tunic); r(11, 11, 1, 4, shade); r(6, 15, 2, 2, '#4a3a5e'); r(10, 15, 2, 2, '#4a3a5e'); r(6, 17, 2, 1, '#7a4a2a'); r(10, 17, 2, 1, '#7a4a2a'); r(6, 14, 6, 1, '#7a4a2a'); d(8, 14, GOLD); d(9, 14, GOLD); }
  r(5, 11, 1, 3, tunic); r(12, 11, 1, 3, shade); d(5, 14, skin); d(12, 14, skin);      /* sleeves and hands */
  r(5, 5, 8, 6, skin); r(7, 7, 1, 2, INK); r(10, 7, 1, 2, INK); d(6, 9, '#f08a7a'); d(11, 9, '#f08a7a'); d(8, 10, '#a84a3f'); d(9, 10, '#a84a3f');
  r(5, 3, 8, 2, hair); r(6, 2, 6, 1, hair); d(5, 5, hair); d(12, 5, hair); if (look) { r(4, 4, 1, 8, hair); r(13, 4, 1, 8, hair); d(6, 5, hair); } else { r(4, 4, 1, 3, hair); r(13, 4, 1, 3, hair); }
  if (c === 0) { r(5, 2, 8, 3, S2); r(6, 1, 6, 1, S2); r(6, 2, 3, 1, S1); r(4, 3, 1, 5, S3); r(13, 3, 1, 5, S3); r(5, 5, 8, 1, S3); r(8, 0, 4, 1, '#e23d3d'); r(9, 1, 3, 1, '#e23d3d'); d(12, 1, '#b32727'); r(7, 11, 3, 1, S1); r(15, 4, 1, 8, S1); d(15, 3, '#fff'); r(14, 12, 3, 1, GOLD); r(15, 13, 1, 2, WOOD); r(2, 10, 3, 5, '#3b67c9'); d(3, 15, '#3b67c9'); r(3, 11, 1, 3, GOLD); r(2, 12, 3, 1, GOLD); }
  if (c === 1) { r(3, 4, 12, 1, '#4c2a96'); r(5, 2, 8, 2, tunic); r(6, 1, 5, 1, tunic); r(8, 0, 4, 1, tunic); d(12, 1, tunic); r(5, 3, 8, 1, GOLD); d(8, 2, '#ffe9a0'); r(15, 7, 1, 11, WOOD); r(14, 3, 3, 3, '#3fe0d0'); d(14, 3, '#c9fff8'); r(14, 6, 3, 1, GOLD); d(8, 12, GOLD); }
  if (c === 2) { r(5, 2, 8, 2, tunic); r(6, 1, 5, 1, tunic); r(4, 3, 1, 5, shade); r(13, 3, 1, 5, shade); r(5, 4, 8, 1, shade); r(11, 0, 1, 2, '#e23d3d'); d(12, 0, '#ff8a5c'); d(14, 5, WOOD); r(15, 6, 1, 2, WOOD); r(16, 8, 1, 5, WOOD); r(15, 13, 1, 2, WOOD); d(14, 15, WOOD); r(14, 6, 1, 9, '#f7f0dc'); r(3, 9, 2, 5, '#7a4a2a'); d(3, 8, '#fff'); d(4, 7, '#e23d3d'); }
  if (c === 3) { r(5, 4, 8, 1, GOLD); r(8, 4, 2, 1, '#3fc47a'); r(8, 12, 2, 2, '#ff6f91'); r(15, 8, 1, 10, '#f0dca4'); r(14, 4, 1, 2, '#ff6f91'); r(16, 4, 1, 2, '#ff6f91'); r(15, 5, 1, 2, '#ff6f91'); d(14, 4, '#ffc0d0'); }
  if (c === 4) { r(8, 11, 2, 3, '#5aa9d6'); r(4, 4, 10, 1, '#6b4226'); r(6, 3, 3, 2, '#6b4226'); r(10, 3, 3, 2, '#6b4226'); r(6, 3, 2, 2, '#63e6e0'); r(10, 3, 2, 2, '#63e6e0'); d(6, 3, '#e4ffff'); d(10, 3, '#e4ffff'); r(15, 9, 1, 2, '#dff6ff'); d(15, 8, WOOD); r(14, 11, 3, 3, '#5ee05a'); d(14, 11, '#dcffd6'); d(16, 13, '#35a83a'); r(6, 15, 6, 1, tunic); }
  if (c === 5) { r(4, 4, 10, 1, shade); r(5, 2, 8, 2, tunic); r(6, 1, 5, 1, tunic); r(12, 0, 2, 2, '#38c6b4'); d(11, 2, '#38c6b4'); d(14, 0, '#9ff0e4'); r(13, 11, 4, 4, '#d89a4e'); r(14, 12, 2, 2, '#5b3016'); r(15, 5, 1, 6, WOOD); r(14, 5, 3, 1, GOLD); d(7, 12, GOLD); }
  if (c === 6) { r(5, 3, 8, 2, '#e23d3d'); r(6, 2, 6, 1, '#e23d3d'); d(7, 3, '#fff'); d(10, 3, '#fff'); r(4, 4, 1, 2, '#b32727'); r(7, 11, 4, 5, '#8a5630'); r(7, 11, 4, 1, '#6b4226'); r(15, 8, 1, 8, WOOD); r(13, 4, 4, 4, S2); r(13, 4, 4, 1, S1); r(16, 5, 1, 3, S3); }
  if (c === 7) { r(5, 2, 8, 2, '#8a5630'); r(4, 3, 1, 5, '#6b4226'); r(13, 3, 1, 5, '#6b4226'); r(5, 0, 2, 2, '#8a5630'); r(11, 0, 2, 2, '#8a5630'); d(6, 1, '#f3b7a0'); d(11, 1, '#f3b7a0'); r(6, 11, 6, 1, '#f0dcb8'); r(14, 9, 3, 3, '#ef5b3a'); r(15, 12, 2, 2, '#ef5b3a'); d(14, 9, '#ffd24a'); d(15, 10, INK); d(16, 8, '#ffd24a'); d(14, 13, '#ef5b3a'); d(16, 14, '#ffd24a'); r(13, 11, 1, 1, '#ff9d4a'); }
  if (G & 4) { const x0 = c > 4 && c < 7 ? 13 : 14, lum = k => { const v = parseInt(k.length === 4 ? k.slice(1).replace(/./g, '$&$&') : k.slice(1), 16); return (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11; }; Object.keys(g).forEach(k => { const [x, y] = k.split(',').map(Number); if (x >= x0 && y >= 3 && g[k] !== hair && g[k] !== INK && !/^#(d8343f|a8232d|ffd24a|ff9d4a|c8371f)$/.test(g[k])) g[k] = lum(g[k]) > 190 ? '#fff3a8' : lum(g[k]) > 105 ? '#ffcf4a' : '#c98a1a'; }); }
  if (G & 1) { d(6, 11, '#d8343f'); d(11, 11, '#d8343f'); d(8, 11, GOLD); d(9, 11, GOLD); }
  if (G & 16) { r(5, 1, 8, 2, GOLD); d(5, 0, GOLD); d(8, 0, GOLD); d(9, 0, GOLD); d(12, 0, GOLD); d(6, 2, '#e23d3d'); d(9, 2, '#3fc47a'); d(11, 2, '#4f8df0'); }
  if (G & 2) { r(0, 15, 4, 3, '#5ee05a'); r(1, 14, 2, 1, '#8ff08a'); d(1, 16, INK); d(3, 16, INK); }
  if (G & 64) { r(0, 13, 4, 5, '#a86f3a'); d(0, 12, '#a86f3a'); d(3, 12, '#a86f3a'); r(1, 16, 2, 2, '#f0dcb8'); d(0, 14, '#fff3a8'); d(3, 14, '#fff3a8'); d(1, 15, '#ff9d4a'); }
  if (G & 8) { d(1, 2, GOLD); d(0, 3, GOLD); d(1, 3, '#fff'); d(2, 3, GOLD); d(1, 4, GOLD); d(3, 0, '#fff3a8'); d(16, 1, '#fff3a8'); d(0, 7, '#fff3a8'); }
  const edge = G & 128 ? '#ffd84a' : INK, o = document.createElement('canvas'); o.width = 18; o.height = 20; const x = o.getContext('2d'), at = (a, b) => g[a + ',' + b];
  for (let a = 0; a < 18; a++) for (let b = 0; b < 20; b++) { const k = at(a, b - 1); if (k) { x.fillStyle = k; x.fillRect(a, b, 1, 1); } else if (at(a - 1, b - 1) || at(a + 1, b - 1) || at(a, b - 2) || at(a, b)) { x.fillStyle = edge; x.fillRect(a, b, 1, 1); } }
  return o.toDataURL();
}
const ok = m => Number.isInteger(m) && m >= 0 && m < COUNT, url = (m, g) => cache[m + ':' + (g || 0)] || (cache[m + ':' + (g || 0)] = draw(m, g || 0));
const DIE = { 4: 'M50 8 94 86H6Z', 6: 'M14 14H86V86H14Z', 8: 'M50 4 92 50 50 96 8 50Z', 10: 'M50 4 95 42 50 96 5 42Z', 20: 'M50 3 92 26V74L50 97 8 74V26Z' }, FAC = { 4: 'M50 8 50 86', 6: 'M14 14 22 22M86 14 78 22M14 86 22 78M86 86 78 78', 8: 'M8 50H92', 10: 'M5 42 50 66 95 42M50 66V96', 20: 'M50 3 24 64H76ZM24 64 8 26M76 64 92 26M24 64 50 97 76 64' };
const dieSVG = (n, v) => `<svg class="die roll" viewBox="0 0 100 100" role="img" aria-label="d${n} shows ${v}"><path d="${DIE[n]}" fill="#b5622c" stroke="#2a2038" stroke-width="5" stroke-linejoin="round"/><path d="${FAC[n]}" fill="none" stroke="#ffd257" stroke-width="2.5" opacity=".75"/><text x="50" y="${n === 4 ? 72 : n === 10 ? 52 : 61}" text-anchor="middle" font-size="${n === 4 ? 30 : 32}" font-weight="800" fill="#fff" stroke="#2a2038" stroke-width="5" paint-order="stroke" font-family="Fredoka,system-ui">${v}</text></svg>`;   /* the dice, shared by the solo game and the Class Boss */
return { die: dieSVG, CLASSES, LOOKS, TONES, COUNT, ok, url, cls: m => CLASSES[Math.floor(m / 12)], parts: m => [Math.floor(m / 12), Math.floor(m / 6) % 2, m % 6], make: (c, l, t) => c * 12 + l * 6 + t, random: () => Math.floor(Math.random() * COUNT),
  img: (m, cl, quiet, g) => ok(m) ? `<img class="px ${cl || ''}" src="${url(m, g)}" alt="${quiet ? '' : CLASSES[Math.floor(m / 12)].n}" width="18" height="20">` : '' };
})();
