// End-to-end checks. Serve the folder (npm start), then: npm test   (needs Playwright; axe-core is optional)
import { createRequire } from 'node:module';
import { PRODUCTS } from '../js/catalog.js';
import { PAGES } from '../js/pages.js';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
let axe; try { axe = require(process.env.AXE ?? 'axe-core'); } catch { console.log('axe-core not found, skipping accessibility scan'); }
const URL_ = process.env.URL ?? 'http://localhost:4173/';
let failed = 0; const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? '  ok  ' : ' FAIL ', name, pass ? '' : info); };
const b = await chromium.launch();
const open = async (w = 1280, now) => { const p = await (await b.newContext({ viewport: { width: w, height: 850 }, reducedMotion: 'reduce' })).newPage(); if (now) await p.clock.setFixedTime(new Date(now)); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('response', r => r.status() >= 400 && p.errs.push(r.status() + ' ' + r.url())); return p; };
const go = async (p, id) => { await p.goto(URL_ + '#' + id); await p.waitForSelector('#view > *'); await p.waitForTimeout(40); };
const DURING = '2027-01-05T12:00:00', AFTER = '2027-01-16T12:00:00', pages = ['shop', 'offer', 'saved', 'wholesale', 'contact', ...Object.keys(PAGES)];

await Promise.all([
  (async () => { // every route, every link, three widths
    await Promise.all([360, 768, 1440].map(async w => { const p = await open(w, DURING), wide = [], blank = []; await go(p, 'shop');
      for (const id of [...pages, 'velorin', 'pallorine', 'talvex-blend']) { await go(p, id); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wide.push(id); if (!await p.$('#view h1')) blank.push(id); }
      ok(`${w}px: nothing overflows`, !wide.length, wide); ok(`${w}px: every page has a heading`, !blank.length, blank); ok(`${w}px: no errors`, !p.errs.length, p.errs); }));
    const p = await open(1280, DURING), known = new Set([...pages, ...PRODUCTS.map(x => x.slug)]), dead = new Set();
    for (const id of known) { await go(p, id); for (const h of await p.$$eval('a[href^="#"]', a => a.map(x => x.getAttribute('href').slice(1)))) if (!known.has(h)) dead.add(h); }
    ok('no dead links', !dead.size, [...dead]);
  })(),
  (async () => { // shopping
    const p = await open(1280, DURING); await go(p, 'shop');
    ok('all products listed', await p.locator('.card').count() === PRODUCTS.length);
    await p.fill('#q', 'tidal'); const hits = await p.locator('.card h3').allInnerTexts(); ok('search finds types', hits.includes('Cyrenth') && hits.length < 4, hits);
    await p.fill('#q', '<img src=x onerror=alert(1)>'); ok('no-match state', await p.locator('#results .empty').count() === 1); await p.click('[data-clear]');
    await p.click('[data-cat=rhythm]'); ok('filter by concern', await p.locator('.card').count() === 6); await p.click('[data-cat=all]');
    await p.selectOption('#sort', 'up'); const prices = (await p.locator('.card .price').allInnerTexts()).map(t => +t.replace(/[^\d.]/g, '')); ok('sort by price', prices.every((n, i) => !i || prices[i - 1] <= n)); await p.selectOption('#sort', 'featured');
    ok('sold out card has no add button', await p.locator('.card:has-text("Pallorine") [data-add]').count() === 0);
    await p.click('.card:has-text("Cyrenth") .btn'); ok('card adds to cart', (await p.locator('dialog#bag[open]').innerText()).includes('100mg')); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('.card');
    await p.click('.card:has-text("Cyrenth") [data-size="100mg"]'); await p.waitForSelector('.pdp'); ok('size chip preselects', await p.isChecked('input[value="100mg"]'));
    await p.click('[data-d="1"]'); ok('price and free bottles update', (await p.innerText('#total')).includes('$136.00') && (await p.innerText('#gift')).includes('+2 free'));
    await p.click('#addBtn'); ok('bag opens with pair', await p.locator('#bag[open]').count() === 1 && (await p.innerText('.tot')).includes('$136.00') && await p.innerText('#bagCount') === '4');
    await p.click('#pay'); ok('checkout stays off', (await p.innerText('#payErr')).includes('switched off'));
    await p.click('[data-k^="p-"]'); ok('quantity keeps focus', await p.evaluate(() => document.activeElement.dataset.k?.startsWith('p-')) && (await p.innerText('.tot')).includes('$204.00'));
    await p.keyboard.press('Escape'); await go(p, 'talvex-blend'); await p.click('#addBtn'); ok('blends get no free bottle', await p.innerText('#bagCount') === '7', await p.innerText('#bagCount'));
    await p.reload(); await p.waitForSelector('.pdp'); ok('bag survives reload', await p.innerText('#bagCount') === '7');
    await p.click('.stage .save'); await go(p, 'saved'); ok('saved item listed', await p.locator('.card').count() === 1);
    await go(p, 'pallorine'); ok('sold out cannot be bought', await p.locator('#addBtn').count() === 0);
    await p.evaluate(() => localStorage.setItem('cerulix.bag', '[{"slug":"cyrenth","size":"100mg","qty":9999,"price":0},{"slug":"nope"},null]')); await p.reload(); ok('tampered bag is cleaned', await p.innerText('#bagCount') === '20');
    await go(p, 'faq'); await p.click('#searchBtn'); ok('search opens from any page', await p.evaluate(() => document.activeElement.id === 'q'));
    await p.click('#finderBtn'); await p.click('[data-goal=structural]'); ok('finder suggests three', await p.locator('.mini li').count() === 3); await p.click('.mini a >> nth=0'); ok('finder closes on pick', await p.waitForFunction(() => !document.getElementById('finder').open, null, { timeout: 3000 }).then(() => true, () => false));
    await go(p, 'contact'); await p.click('form .btn'); ok('empty form explains', (await p.innerText('#err')).includes('Your name'));
    await p.fill('#name', 'A'); await p.fill('#email', 'a@b.co'); await p.fill('#message', '<b>x</b>'); await p.click('form .btn'); ok('form admits nothing is sent', (await p.innerText('#sent')).includes('nothing was sent') && (await p.innerText('#sent pre')).includes('<b>x</b>'));
    ok('concept notice on every page', (await p.innerText('#notice')).includes('fictional')); await go(p, 'nonsense'); ok('unknown address shows shop', await p.locator('.hero').count() === 1); ok('shopping: no errors', !p.errs.length, p.errs);
    await p.setViewportSize({ width: 390, height: 800 }); await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(150); await p.click('.card:nth-child(9) h3 a'); await p.waitForSelector('.pdp'); await p.goBack(); await p.waitForSelector('.hero'); await p.waitForTimeout(100); ok('Back returns to your place', await p.evaluate(() => scrollY) > 900, await p.evaluate(() => scrollY));
  })(),
  (async () => { const p = await open(1280, AFTER); await go(p, 'shop'); ok('offer ends by itself', await p.locator('.badge').count() === 0 && await p.locator('#marquee').isHidden()); await go(p, 'cyrenth'); await p.click('#addBtn'); ok('no free bottle after the end date', await p.innerText('#bagCount') === '1'); await p.keyboard.press('Escape'); await go(p, 'offer'); ok('offer page says it ended', (await p.innerText('h1')).includes('ended')); })(),
  axe && (async () => { const found = {}; for (const w of [390, 1280]) { const p = await open(w, DURING); await go(p, 'shop'); await p.evaluate(axe.source);
    const scan = async id => { for (const v of (await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }))).violations) found[v.id] = [id, v.nodes[0].html.slice(0, 120), v.nodes[0].any[0]?.message]; };
    for (const id of ['shop', 'cyrenth', 'offer', 'contact', 'label', 'index-az', 'faq', 'families']) { await go(p, id); await scan(id); } await p.evaluate(() => { document.querySelector('#finderBtn').click(); document.querySelector('[data-goal]').click(); }); await scan('finder'); await p.keyboard.press('Escape'); await go(p, 'cyrenth'); await p.click('#addBtn'); await scan('bag'); }
    ok('accessibility scan', !Object.keys(found).length, found); })(),
]);
await b.close(); console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
