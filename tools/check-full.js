/* Class boss with a full class. node tools/check-full.js bots|phones [folder for screenshots]
   bots:   the practice run with 40 pretend students, whole battles on three screen sizes
   phones: 36 real join pages in one browser (?net=local), with long nicknames, dropped phones and a projector reload */
const { serve, route, chromium } = require('./browser.js'), PART = process.argv[2] || 'bots', SHOT = process.argv[3]; let bad = 0;
const say = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) bad++; };
(async () => {
  const s = await serve(), b = await chromium.launch(), base = `http://127.0.0.1:${s.address().port}/beakersbeasts/`, err = [];
  const ctx = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }); await route(c); c.setDefaultTimeout(20000); c.on('page', p => p.on('pageerror', e => err.push(e.message))); return c; };
  const shot = async (p, n) => { if (SHOT) await p.screenshot({ path: `${SHOT}/full-${n}.png` }); };
  const layout = p => p.evaluate(() => { const r = x => { const e = document.querySelector(x); return e && e.getBoundingClientRect(); }, card = document.querySelector('#card'), k = r('#card') || r('.lobbyx'), a = [...document.querySelectorAll('#army img')].filter(i => i.offsetWidth).map(i => i.getBoundingClientRect()), n = [...document.querySelectorAll('.names button')]; return { x: document.documentElement.scrollWidth - innerWidth, card: card ? card.scrollHeight - card.clientHeight : 0, army: a.length, off: a.filter(q => q.left < -1 || q.right > innerWidth + 1 || q.top < 0).length, over: k ? a.filter(q => q.right > k.left + 4).length : 0, tall: a.length ? Math.round(100 * (innerHeight - Math.min(...a.map(q => q.top))) / innerHeight) : 0, wide: n.filter(e => e.scrollWidth > e.clientWidth + 1).length }; });
  const good = (l, n) => l.x <= 1 && l.card <= 2 && !l.off && !l.over && !l.wide && l.army === n && l.tall < 60;
  if (PART === 'bots') await Promise.all([[1280, 720], [1024, 768], [1920, 1080]].map(async ([w, h]) => {
    const c = await ctx(w, h), p = await c.newPage(), out = []; p.on('request', r => { if (!r.url().startsWith(base.slice(0, 22)) && !/itsdrdan\.github\.io|fonts\.g(oogleapis|static)\.com/.test(r.url()) && !/^(data|blob):/.test(r.url())) out.push(r.url()); });
    await p.goto(base + 'class/?mute=1&fast&bots=40'); const before = await p.evaluate(() => JSON.stringify(localStorage)); await p.click('[data-n="12"]'); await p.click('#try'); await p.waitForFunction(() => document.querySelector('#count').textContent === '40'); await shot(p, `lobby-${w}`); let l = await p.evaluate(() => { const e = document.querySelector('#fight').getBoundingClientRect(); return { b: e.bottom, h: innerHeight, x: document.documentElement.scrollWidth - innerWidth }; }); say(l.x <= 1, `${w}: the lobby holds 40 names`);
    await p.click('#fight'); await p.waitForSelector('.intro'); await p.click('#next'); let q = 0, pw = 0, two = 0, worst = 0, fails = [];
    for (let i = 0; i < 80; i++) {
      await p.waitForSelector('#rev, #talk, .opt.right, .low3, .end17', { state: 'attached' }); if (await p.$('.end17')) break;
      const L = await layout(p); worst = Math.max(worst, L.tall); if (!good(L, 40)) fails.push(JSON.stringify(L));
      if (await p.$('#talk')) { two++; await p.click('#talk'); await p.click('#next'); await p.waitForFunction(() => !document.querySelector('#talk') && document.querySelector('.opt.right')); }
      if (await p.$('.pwo.right')) pw++; else { q++; await p.waitForFunction(() => !/rolls for/.test((document.querySelector('#rolled') || {}).textContent || '')); if (q === 2) await shot(p, `reveal-${w}`); }
      const old = await p.$('#card'); await p.click('#next'); await p.waitForFunction(o => !o.isConnected, old);
    }
    say(q >= 6 && !fails.length, `${w}: ${q} questions, ${two} second votes and ${pw} powers with 40 heroes fit (tallest army ${worst}% of the screen) ${fails.slice(0, 2).join(' ')}`); await shot(p, `end-${w}`);
    await p.click('#close'); await p.waitForSelector('#try'); const keys = await p.evaluate(() => Object.keys(localStorage).filter(k => /classboss-(live|last|miss|seen)/.test(k))); say(!keys.length && !out.length, `${w}: the practice run saves nothing and sends nothing ${keys} ${out.slice(0, 2)}`); await c.close();
  }));
  else {
    const N = 36, c = await ctx(1280, 720), H = await c.newPage(); await H.goto(base + 'class/?net=local&mute=1&fast'); await H.click('[data-n="4"]'); await H.click('[data-sec="0"]'); await H.click('#open'); const code = await H.textContent('.code');
    const ph = []; for (let k = 0; k < N; k += 6) ph.push(...await Promise.all([0, 1, 2, 3, 4, 5].map(async j => { const p = await c.newPage(); await p.setViewportSize({ width: 390, height: 700 }); await p.goto(base + `join/?net=local&pid=p${k + j}&c=${code}`); await p.waitForSelector('#nm'); return p; })));
    for (const [i, p] of ph.entries()) { await p.evaluate(n => { document.querySelector('#nm').value = n; document.querySelector('#join').click(); }, i % 6 ? 'Player ' + i : 'WWWWWWWWWWWWWW' + String(i).padStart(2, '0')); await p.waitForFunction(() => /You’re in/.test(document.body.textContent)); }
    await H.waitForFunction(n => +document.querySelector('#count').textContent === n, N); await shot(H, 'phones-lobby'); const l = await layout(H); say(l.x <= 1 && !l.wide, `${N} phones joined, long nicknames fit`);
    await H.click('#fight'); await H.waitForSelector('.intro'); await H.click('#next'); await H.waitForFunction(() => CBOSS.B.g.cur);
    const cur = () => H.evaluate(() => { const c = CBOSS.B.g.cur; return { ik: c.ik, a: c.o.indexOf(CBOSS.ask4(c.id).a) }; }), tap = async (list, right) => { const g = await cur(); for (const i of list) { await ph[i].waitForFunction(ik => CBPHONE.p && CBPHONE.p.ik === ik, g.ik); await ph[i].evaluate(k => document.querySelector(`[data-k="${k}"]`).click(), i < right ? g.a : (g.a + 1) % 4); } };
    const all = [...ph.keys()]; let t = Date.now(); await tap(all.slice(0, 30), 30); say(/30<\/b> of 36/.test(await H.innerHTML('#stat')) || (await H.waitForFunction(() => /30 of 36 answered/.test(document.querySelector('#stat').textContent)), true), '30 of 36 answers counted');
    /* six phones lose the connection: the class does not wait for them */
    await Promise.all(ph.slice(30).map(p => p.close())); await H.evaluate(async code => { const n = await CGNET.open(); for (let i = 30; i < 36; i++) await n.set(`games/${code}/players/p${i}/on`, false); }, code); await H.waitForSelector('.opt.right'); say(await H.textContent('#hereN') === '30' && (await H.evaluate(() => CBOSS.B.g.log[0].pct)) === 100, 'six dropped phones do not hold up the class');
    for (let i = 30; i < 36; i++) { const p = ph[i] = await c.newPage(); await p.setViewportSize({ width: 390, height: 700 }); await p.goto(base + `join/?net=local&pid=p${i}&c=${code}`); } await H.waitForFunction(() => document.querySelector('#hereN').textContent === '36'); const L = await layout(H); say(good(L, N), `they come back, and ${N} heroes fit ${good(L, N) ? '' : JSON.stringify(L)}`); await shot(H, 'phones-reveal');
    await H.reload(); await H.click('#resume'); await H.waitForSelector('.low3'); await H.click('#next'); await H.waitForFunction(() => CBOSS.B.g.cur); await Promise.all([31, 32, 33].map(i => ph[i].reload())); await tap(all, 29); await H.waitForSelector('.opt.right'); say(await H.evaluate(() => { const x = CBOSS.B.g.log[1]; return x.tot === 36 && x.pct === 81; }), 'after a projector reload and three phone reloads, all 36 answers count'); await c.close();
  }
  say(!err.length, 'no errors on any page ' + err.slice(0, 3).join(' | ')); await b.close(); s.close(); console.log(bad ? `✗ ${bad} problems` : '✓ all good'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message.slice(0, 500)); process.exit(1); });
