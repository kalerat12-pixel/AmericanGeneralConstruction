// Step 1: draws every vial label as a flat PNG (needs Playwright + Chromium).
// node labels.mjs <outDir>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { PRODUCTS, CATEGORIES } from '../../js/catalog.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = path.resolve(process.argv[2] ?? 'out'); mkdirSync(out, { recursive: true });
const fonts = pathToFileURL(fileURLToPath(new URL('../../fonts/', import.meta.url))).href;
const jobs = PRODUCTS.map(p => ({ slug: p.slug, name: p.name, type: p.type, size: p.sizes[0].label, glass: p.glass, powder: p.powder, color: CATEGORIES.find(c => c.id === p.cat).color, cat: p.cat }));
writeFileSync(path.join(out, 'jobs.json'), JSON.stringify(jobs));
const logo = readFileSync(new URL('../../img/logo.svg', import.meta.url)).toString('base64');
const html = j => `<style>
@font-face{font-family:M;src:url(${fonts}dm-mono-latin-400-normal.woff2)}
@font-face{font-family:S;src:url(${fonts}instrument-serif-latin-400-italic.woff2);font-style:italic}
*{box-sizing:border-box;margin:0}body{width:2180px;height:1060px;background:#f7f4ee;color:#25221f;position:relative;overflow:hidden}
.strip{position:absolute;left:548px;top:0;bottom:0;width:26px;background:${j.color}}
.f{position:absolute;left:640px;width:930px;top:72px;bottom:66px;display:flex;flex-direction:column}
.logo{display:block;height:142px;align-self:flex-start}
hr{border:0;border-top:4px solid #25221f;opacity:.28;margin:30px 0 0}
h1{font:italic 400 200px/.92 S;letter-spacing:-3px;margin-top:auto;white-space:nowrap;transform-origin:0 100%}
.t{font:400 43px/1.2 M;margin-top:26px;letter-spacing:-1px;white-space:nowrap}
.s{display:flex;justify-content:space-between;align-items:end;margin-top:auto}.s b{font:italic 400 118px/.8 S;color:${j.color};filter:brightness(.82)}
.s small{font:400 32px/1.25 M;text-align:right;opacity:.75}
.side{position:absolute;left:1690px;top:70px;width:420px;font:400 26px/1.45 M;opacity:.7}
</style><div class=strip></div><div class=f><img class=logo src="data:image/svg+xml;base64,${logo}"><hr>
<h1>${j.name}</h1><div class=t>${j.type}</div><div class=s><b>${j.size}</b><small>Concept<br>design</small></div></div>
<div class=side>DESIGN CONCEPT<br>Invented product.<br>Not for sale or use.</div>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2180, height: 1060 } });
writeFileSync(path.join(out, 'l.html'), ''); await pg.goto(pathToFileURL(path.join(out, 'l.html')).href);
for (const j of jobs) {
  await pg.setContent(html(j)); await pg.evaluate(() => document.querySelector('.logo').decode()); await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => { for (const [s, max] of [['h1', 900], ['.t', 900]]) { const e = document.querySelector(s); const r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; if (w > max) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * max / w + 'px'; } });
  await pg.screenshot({ path: path.join(out, `label-${j.slug}.png`) });
}
await b.close();
