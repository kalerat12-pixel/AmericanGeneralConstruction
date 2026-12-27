import { CATEGORIES, PRODUCTS } from './catalog.js';
import { CONFIG } from './config.js';
import { PAGES, LEARN } from './pages.js';
import * as store from './store.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => '$' + n.toFixed(2);
const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cat = id => CATEGORIES.find(c => c.id === id);
const firstInStock = p => p.sizes.find(s => s.stock);
const photo = p => `img/products/${p.slug}.webp`;
const mark = `<span class="mark">${CATEGORIES.map(c => `<i style="background:${c.color}"></i>`).join('')}</span><span class="word"><b>Cerulix</b>Labs</span>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const view = $('#view');
const catalog = { q: '', cat: 'all', sort: 'featured' };   // survives moving between pages
let wantedSize = null;                                     // set when a size chip is clicked

const say = text => {
  $('#live').textContent = ''; setTimeout(() => { $('#live').textContent = text; }, 30);
  const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('on'), 2400);
};

/* ---------- product cards ---------- */
function card(p, i = 9) {
  const c = cat(p.cat), low = Math.min(...p.sizes.map(s => s.price)), open = firstInStock(p);
  return `<li class="card" style="--c:${c.color};--t:${c.tint}">
    <a class="photo" href="#${p.slug}" tabindex="-1" aria-hidden="true"><img src="${photo(p)}" width="800" height="900" alt="" ${i < 4 ? '' : 'loading="lazy"'}></a>
    ${p.pick ? '<span class="tag"><i></i>Our pick</span>' : ''}
    <button type="button" class="save" data-save="${p.slug}" aria-pressed="${store.isSaved(p.slug)}" aria-label="Save ${esc(p.name)}">${icon('heart')}</button>
    <span class="price">${p.sizes.length > 1 ? '<small>from</small> ' : ''}${usd(low)}</span>
    <div class="info">
      <h3><a href="#${p.slug}">${p.name}</a></h3>
      ${p.parts ? `<p class="parts">${p.parts}</p>` : ''}
      <p class="type"><i></i>${p.type}</p>
      <div class="sizes">${p.sizes.map(s => s.stock ? `<a href="#${p.slug}" data-size="${s.label}" aria-label="${esc(p.name)}, ${s.label}">${s.label}</a>` : `<s aria-label="${s.label}, sold out">${s.label}</s>`).join('')}</div>
    </div>
    <div class="act"><a class="btn" href="#${p.slug}" aria-label="View ${esc(p.name)}">${icon('file')}View</a>
      ${open ? `<button type="button" class="quick" data-add="${p.slug}" data-label="${open.label}" aria-label="Add ${esc(p.name)} ${open.label} to bag">${icon('plus')}</button>` : ''}</div>
  </li>`;
}
const grid = list => `<ul class="grid">${list.map(card).join('')}</ul>`;

function filtered() {
  const words = catalog.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter(p => (catalog.cat === 'all' || p.cat === catalog.cat) &&
    words.every(w => `${p.name} ${p.type} ${p.inci} ${p.parts ?? ''} ${cat(p.cat).name} ${p.about}`.toLowerCase().includes(w)));
  const low = p => Math.min(...p.sizes.map(s => s.price));
  const by = { name: (a, b) => a.name.localeCompare(b.name), up: (a, b) => low(a) - low(b), down: (a, b) => low(b) - low(a) }[catalog.sort];
  return by ? [...list].sort(by) : list;
}

/* ---------- shop ---------- */
function shop() {
  const live = store.offerLive();
  view.innerHTML = `
  <section class="hero" aria-labelledby="heroTitle">
    <picture><source media="(max-width:760px)" srcset="img/hero-mobile.webp"><img src="img/hero.webp" width="1980" height="720" alt="Three CerulixLabs dropper bottles on stone blocks, with soft leaf shadows on the wall behind them" fetchpriority="high"></picture>
    ${live ? '<a class="badge" href="#offer"><span>Buy 1,<br>Get 1<br>FREE</span></a>' : ''}
    <div class="copy"><h1 id="heroTitle"><span>Peptide Skincare</span> Shipped To Your Door</h1>
      <div class="sub"><p class="lead">Every active named. Tracked US shipping.</p>
      <p class="fine">${live ? `Same bottle, same size. Through ${store.offerEndsText()}. Blends excluded.` : 'One main active per bottle, named on the front.'}</p>
      <ul class="trust"><li>${icon('truck')}Tracked<br>US Shipping</li><li>${icon('list')}Actives<br>On The Label</li><li>${icon('drop')}Topical<br>Use Only</li></ul></div></div>
  </section>
  <section class="shop" aria-labelledby="shopTitle">
    <div class="shophead">
      <div><p class="over">Full catalog</p><h2 id="shopTitle">The collection</h2></div>
      <a class="whole" href="#wholesale">Buying for a spa or shop? See wholesale →</a>
      <button class="round filterBtn" type="button" id="filterBtn" aria-expanded="false" aria-controls="bar" aria-label="Search and sort">${icon('sliders')}</button>
      <div class="bar" id="bar"><label class="find">${icon('search')}<span class="sr">Search products</span><input id="q" type="search" placeholder="Search by name, concern, or ingredient" autocomplete="off"></label>
        <label class="sort"><span class="sr">Sort products</span><select id="sort"><option value="featured">Featured</option><option value="name">Name: A to Z</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select>${icon('down')}</label></div>
    </div>
    <div class="tabs"><div class="scroll" role="group" aria-label="Filter by concern">${[{ id: 'all', name: 'All', color: 'var(--accent)' }, ...CATEGORIES].map(c =>
      `<button type="button" data-cat="${c.id}" style="--c:${c.color}"><i></i>${c.name} <small>${c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === c.id).length}</small></button>`).join('')}</div><output id="count"></output></div>
    <p class="about" id="catAbout"></p><div id="results"></div>
  </section>`;
  $('#q').value = catalog.q; $('#sort').value = catalog.sort;
  $('#q').oninput = e => { catalog.q = e.target.value; results(); };
  $('#sort').onchange = e => { catalog.sort = e.target.value; results(); };
  $('#filterBtn').onclick = e => { const on = $('#bar').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', on); if (on) $('#q').focus(); };
  if (catalog.q || catalog.sort !== 'featured') $('#bar').classList.add('open');
  results();
}
function results() {
  const list = filtered();
  $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === catalog.cat));
  $('#count').textContent = plural(list.length, 'product');
  $('#catAbout').textContent = cat(catalog.cat)?.about ?? ''; $('#catAbout').hidden = catalog.cat === 'all';
  $('#results').innerHTML = list.length ? grid(list) : `<div class="empty"><h3>No match for that</h3><p>Try an ingredient such as “ceramide”, or a concern such as “tone”.</p><button type="button" class="btn slim" data-clear>Show all products</button></div>`;
}

/* ---------- product page ---------- */
function product(p) {
  const c = cat(p.cat); let size = p.sizes.find(s => s.label === wantedSize && s.stock) ?? firstInStock(p) ?? p.sizes[0], qty = 1; wantedSize = null;
  const soldOut = !firstInStock(p), bogo = store.hasBogo(p);
  const mates = PRODUCTS.filter(o => o !== p && o.cat === p.cat && firstInStock(o)).slice(0, 4);
  view.innerHTML = `
  <article class="pdp" style="--c:${c.color};--t:${c.tint}">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#shop">All products</a><span>/</span><a href="#shop" data-go-cat="${c.id}">${c.name}</a><span>/</span><b aria-current="page">${p.name}</b></nav>
    <div class="stage"><img src="${photo(p)}" width="800" height="900" alt="${esc(p.name)} serum bottle with a ${c.name.toLowerCase()} coloured cap">${bogo ? '<span class="ribbon">Buy one, get one</span>' : ''}
      <button type="button" class="save" data-save="${p.slug}" aria-pressed="${store.isSaved(p.slug)}" aria-label="Save ${esc(p.name)}">${icon('heart')}</button></div>
    <div class="buy">
      <p class="type"><i></i>${c.name}</p><h1>${p.name}</h1><p class="kind">${p.parts ?? p.type}</p><p class="desc">${p.about}</p>
      <fieldset><legend>Size</legend><div class="opts">${p.sizes.map(s => `<label><input type="radio" name="size" value="${s.label}" ${s === size ? 'checked' : ''} ${s.stock ? '' : 'disabled'}><span>${s.label}<small>${s.stock ? usd(s.price) : 'Sold out'}</small></span></label>`).join('')}</div></fieldset>
      ${soldOut ? '<p class="gift">Sold out for now. Save it with the heart to find it again later.</p>' : `
      <div class="row"><div class="step"><button type="button" data-d="-1" aria-label="One fewer">${icon('minus')}</button><output id="qty" aria-label="Quantity">1</output><button type="button" data-d="1" aria-label="One more">${icon('plus')}</button></div><p class="total" id="total"></p></div>
      ${bogo ? '<p class="gift" id="gift"></p>' : ''}
      <button type="button" class="btn big" id="addBtn"></button>`}
      <p class="fine">${CONFIG.notice}</p>
      <details open><summary>Key ingredients</summary><p>${p.inci}</p></details>
      <details><summary>How to use</summary><p><b>${p.use}.</b> ${p.cat === 'scalp' ? 'Part dry or towel-dried hair, apply along the parting and massage in for a minute.' : 'Press three to five drops into clean skin, then follow with moisturiser. In the morning, finish with sunscreen.'}</p>${p.avoid ? `<p>${p.avoid}</p>` : ''}<p>New to it? <a href="#patch-testing">Patch test first</a>.</p></details>
      <details><summary>Shipping and returns</summary><p>Tracked shipping to US addresses. See <a href="#shipping">Shipping</a> and <a href="#returns">Returns</a>.</p></details>
    </div>
  </article>
  <section class="more"><h2>More for ${c.name.toLowerCase()}</h2>${grid(mates)}</section>`;
  if (soldOut) return;
  const paint = () => {
    $('#qty').textContent = qty; const t = size.price * qty;
    $('#total').innerHTML = `<b>${usd(t)}</b>${bogo ? `<small>${usd(size.price / 2)} a bottle</small>` : ''}`;
    if (bogo) $('#gift').innerHTML = `<b>+${qty} free.</b> ${qty === 1 ? `A matching ${size.label} bottle is` : `${qty} matching ${size.label} bottles are`} added for you, worth ${usd(t)}.`;
    $('#addBtn').innerHTML = `${icon('bag')}Add to bag${bogo ? ` · ${qty} + ${qty} free` : ''}`;
  };
  $$('input[name=size]').forEach(r => { r.onchange = () => { size = p.sizes.find(s => s.label === r.value); paint(); }; });
  $$('.step button').forEach(b => { b.onclick = () => { qty = Math.min(store.MAX_QTY, Math.max(1, qty + Number(b.dataset.d))); paint(); }; });
  $('#addBtn').onclick = () => { if (store.add(p.slug, size.label, qty)) openBag(); };
  paint();
}

/* ---------- offer ---------- */
function offer() {
  const live = store.offerLive(), list = PRODUCTS.filter(p => store.hasBogo(p) && firstInStock(p));
  view.innerHTML = live ? `
  <section class="offer"><div><h1>Buy one.<br>The second is on us.</h1><p class="lead">Pick any eligible bottle and a matching one, same product and same size, goes in your bag free.</p>
    <ul class="how"><li><b>Yours</b>The bottle you choose, at its usual price.</li><li><b>On us</b>Its twin, added automatically. No code.</li><li><b>Again</b>It repeats on every pair, with no minimum.</li></ul>
    <p class="fine">Through ${store.offerEndsText()}. Blends are excluded.</p></div><img src="img/pair.webp" width="1200" height="1000" alt="Two matching Matrix Duo bottles side by side on a stone block"></section>
  <section class="shop"><div class="shophead"><h2>${plural(list.length, 'eligible product')}</h2></div><ul class="deals">${list.map(p => { const s = firstInStock(p); return `
    <li style="--c:${cat(p.cat).color};--t:${cat(p.cat).tint}"><a href="#${p.slug}" tabindex="-1" aria-hidden="true"><img src="${photo(p)}" width="800" height="900" alt="" loading="lazy"></a><div><h3><a href="#${p.slug}">${p.name}</a></h3><p>2 × ${s.label} for ${usd(s.price)}</p></div><p class="each"><b>${usd(s.price / 2)}</b> each</p><button type="button" class="btn slim" data-add="${p.slug}" data-label="${s.label}" aria-label="Add two ${esc(p.name)} ${s.label} to bag">Add pair</button></li>`; }).join('')}</ul></section>`
  : `<section class="text"><h1>This offer has ended</h1><p class="lead">Buy one, get one is not running at the moment.</p><p><a class="btn slim" href="#shop">See the collection</a></p></section>`;
}

/* ---------- saved, forms, text ---------- */
function saved() {
  const list = store.savedItems();
  view.innerHTML = `<section class="shop solo"><div class="shophead"><h1>Saved</h1></div>${list.length ? grid(list) : `<div class="empty"><h3>Nothing saved yet</h3><p>Tap the heart on any product to keep it here.</p><a class="btn slim" href="#shop">Browse the collection</a></div>`}</section>`;
}
const field = (id, label, type = 'text', extra = '') => `<label for="${id}">${label}${type === 'area' ? `<textarea id="${id}" name="${id}" rows="5" required maxlength="3000" ${extra}></textarea>` : `<input id="${id}" name="${id}" type="${type}" maxlength="200" ${extra}>`}</label>`;
function form(kind) {
  const trade = kind === 'wholesale';
  const reach = [CONFIG.email && `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>`, CONFIG.phone].filter(Boolean).join(' · ');
  view.innerHTML = `<section class="formpage"><div><h1>${trade ? 'Stock CerulixLabs' : 'Talk to us'}</h1><p class="lead">${trade ? 'For spas, salons, clinics and shops. Tell us a little about your business and what you would like to carry.' : 'A question about an order, an ingredient or your routine. Ask away.'}</p>
    ${reach ? `<p>${reach}</p>` : ''}<img src="img/${trade ? 'pair' : 'hero-mobile'}.webp" alt="" loading="lazy"></div>
    <form id="form" novalidate>${field('name', 'Your name', 'text', 'required autocomplete="name"')}${field('email', 'Email', 'email', 'required autocomplete="email"')}
    ${trade ? field('business', 'Business name', 'text', 'required autocomplete="organization"') : field('order', 'Order number (optional)')}${field('message', trade ? 'What would you like to stock?' : 'Message', 'area')}
    <p class="err" role="alert" id="err"></p><button class="btn big">Send message</button><div id="sent"></div></form></section>`;
  const f = $('#form'), key = 'cerulix.draft.' + kind;
  try { Object.entries(JSON.parse(sessionStorage.getItem(key)) ?? {}).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; }); } catch { /* no draft */ }
  f.oninput = () => { try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(new FormData(f)))); } catch { /* storage off */ } };
  f.onsubmit = async e => {
    e.preventDefault(); const bad = [...f.elements].find(x => x.willValidate && !x.checkValidity());
    $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); $('#err').textContent = bad.type === 'email' && bad.value ? 'That email address does not look complete.' : `Please fill in “${bad.labels[0].firstChild.textContent.trim()}”.`; return; }
    $('#err').textContent = ''; const data = Object.fromEntries(new FormData(f)), box = $('#sent');
    if (!CONFIG.formEndpoint) {
      box.innerHTML = '<div class="box"><h3>This form is not connected yet</h3><p>Nothing was sent. Here is your message, so you can copy it.</p><pre></pre><button type="button" class="btn slim">Copy message</button></div>';
      const text = Object.entries(data).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n'); $('pre', box).textContent = text;
      $('button', box).onclick = () => navigator.clipboard.writeText(text).then(() => say('Copied'), () => say('Select the text to copy it')); return;
    }
    const b = $('button', f); b.disabled = true;
    try {
      const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ kind, ...data }) });
      if (!r.ok) throw new Error(r.status);
      f.reset(); sessionStorage.removeItem(key); box.innerHTML = '<div class="box"><h3>Message sent</h3><p>Thank you. We will reply by email.</p></div>';
    } catch { $('#err').textContent = 'That did not go through. Your message is still here, so please try again.'; }
    b.disabled = false;
  };
}
function text(id) {
  const pg = PAGES[id], learn = LEARN.includes(id);
  let body = pg.body ?? '';
  if (pg.faq) body = pg.faq.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
  if (id === 'ingredients') {
    const map = new Map(); PRODUCTS.forEach(p => p.inci.split(', ').forEach(n => map.set(n, [...(map.get(n) ?? []), p])));
    body = `<dl class="index">${[...map].sort(([a], [b]) => a.localeCompare(b)).map(([n, ps]) => `<div><dt>${n}</dt><dd>${ps.map(p => `<a href="#${p.slug}" style="--c:${cat(p.cat).color}"><i></i>${p.name}</a>`).join('')}</dd></div>`).join('')}</dl>`;
  }
  view.innerHTML = `<section class="text ${learn ? 'learn' : ''}">${learn ? `<nav class="side" aria-label="Guides">${LEARN.map(l => `<a href="#${l}" ${l === id ? 'aria-current="page"' : ''}>${PAGES[l].nav}</a>`).join('')}</nav>` : ''}
    <div><h1>${pg.title}</h1><p class="lead">${pg.lead}</p>${pg.policy && CONFIG.draftPolicies ? '<p class="draft">Sample wording. Have it reviewed and replace it before launch.</p>' : ''}${pg.pic ? `<img src="img/${pg.pic}.webp" width="1200" height="1000" alt="Two CerulixLabs bottles on a stone block">` : ''}${body}</div></section>`;
}

/* ---------- bag ---------- */
const bagEl = $('#bag');
function paintBag() {
  const { lines, bottles, total, savings } = store.summary();
  $('#bagCount').textContent = bottles; $('#bagCount').hidden = !bottles;
  $('#bagBtn').setAttribute('aria-label', bottles ? `Open bag, ${plural(bottles, 'bottle')}` : 'Open bag');
  const n = store.savedItems().length; $('#savedCount').textContent = n; $('#savedCount').hidden = !n;
  $$('[data-save]').forEach(b => b.setAttribute('aria-pressed', store.isSaved(b.dataset.save)));
  const focus = bagEl.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  bagEl.innerHTML = `<div class="top"><h2 id="bagTitle">Your bag</h2><button type="button" class="round" data-close aria-label="Close bag">${icon('x')}</button></div>
  ${lines.length ? `<ul class="lines">${lines.map(l => `<li style="--t:${cat(l.product.cat).tint}"><img src="${photo(l.product)}" alt="" width="800" height="900"><div><h3><a href="#${l.slug}">${l.product.name}</a></h3><p>${l.size} · ${usd(l.price)}</p>
      <div class="step"><button type="button" data-k="m-${l.slug}-${l.size}" data-line="${l.slug}" data-label="${l.size}" data-qty="${l.qty - 1}" aria-label="${l.qty === 1 ? 'Remove' : 'One fewer'} ${esc(l.product.name)}">${icon(l.qty === 1 ? 'x' : 'minus')}</button><output>${l.qty}</output><button type="button" data-k="p-${l.slug}-${l.size}" data-line="${l.slug}" data-label="${l.size}" data-qty="${l.qty + 1}" ${l.qty >= store.MAX_QTY ? 'disabled' : ''} aria-label="One more ${esc(l.product.name)}">${icon('plus')}</button></div>
      ${l.free ? `<p class="gift"><b>+${l.free} free</b> to match</p>` : ''}</div><b>${usd(l.total)}</b></li>`).join('')}</ul>
    <div class="sum">${savings ? `<p><span>Free bottles</span><span>worth ${usd(savings)}</span></p>` : ''}<p><span>Shipping</span><span>Free</span></p><p class="tot"><span>Total</span><span>${usd(total)}</span></p><p class="err" id="payErr" role="alert"></p><button type="button" class="btn big" id="pay" data-k="pay">Check out</button><p class="fine">Tax is worked out at checkout.</p></div>`
  : `<div class="empty"><h3>Your bag is empty</h3><p>${store.offerLive() ? 'Add an eligible bottle and its twin comes free.' : 'Everything you add will wait for you here.'}</p><button type="button" class="btn slim" data-close>Keep browsing</button></div>`}`;
  if (focus) ($(`[data-k="${CSS.escape(focus)}"]:not(:disabled)`, bagEl) ?? $('[data-close]', bagEl)).focus();
}
function openBag() { paintBag(); if (!bagEl.open) bagEl.showModal(); }
async function pay(btn) {
  const err = $('#payErr');
  if (!CONFIG.checkoutEndpoint) { err.textContent = 'Checkout is not connected yet, so no order was placed. Your bag is saved in this browser.'; return; }
  btn.disabled = true; err.textContent = '';
  try {
    const r = await fetch(CONFIG.checkoutEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: store.summary().lines.map(({ slug, size, qty, free }) => ({ slug, size, qty, free })) }) });
    if (!r.ok) throw new Error(r.status);
    const url = new URL((await r.json()).url); if (url.protocol !== 'https:') throw new Error('unsafe url');
    location.assign(url.href);
  } catch { err.textContent = 'Checkout did not open. Nothing was charged, so please try again.'; btn.disabled = false; }
}

/* ---------- find your formula ---------- */
const finder = $('#finder');
function paintFinder(goal, time) {
  const picks = goal && PRODUCTS.filter(p => p.cat === goal && firstInStock(p) && (p.use.toLowerCase().includes(time))).slice(0, 3);
  finder.innerHTML = `<div class="top"><h2 id="finderTitle">Find your formula</h2><button type="button" class="round" data-close aria-label="Close">${icon('x')}</button></div>
  <p>What should it help with?</p><div class="opts">${CATEGORIES.map(c => `<button type="button" data-goal="${c.id}" aria-pressed="${c.id === goal}" style="--c:${c.color}"><i></i>${c.name}</button>`).join('')}</div>
  ${goal ? `<p>When will you use it?</p><div class="opts">${['morning', 'evening'].map(t => `<button type="button" data-time="${t}" aria-pressed="${t === time}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
    <ul class="mini">${picks.map(p => `<li style="--t:${cat(p.cat).tint}"><img src="${photo(p)}" alt="" width="800" height="900"><div><a href="#${p.slug}">${p.name}</a><p>${p.type}</p></div><span>${usd(firstInStock(p).price)}</span></li>`).join('')}</ul>` : ''}
  <p class="fine">Still not sure? Read the <a href="#faq">FAQ</a> or <a href="#contact">ask us</a>.</p>`;
  $$('[data-goal]', finder).forEach(b => { b.onclick = () => { paintFinder(b.dataset.goal, time ?? 'evening'); $(`[data-goal=${b.dataset.goal}]`, finder).focus(); }; });
  $$('[data-time]', finder).forEach(b => { b.onclick = () => { paintFinder(goal, b.dataset.time); $(`[data-time=${b.dataset.time}]`, finder).focus(); }; });
}

/* ---------- page frame ---------- */
function frame() {
  $('[data-mark]').innerHTML = mark; $('#announcement').textContent = CONFIG.announcement; $('#notice').textContent = CONFIG.notice;
  const live = store.offerLive();
  if (live) {
    const row = `<span class="chip dark"><i></i>BOGO is live</span><span>A free twin for your bottle</span><a class="chip" href="#offer">Buy <b>1</b> get <b>1</b> free →</a>${['Blends excluded', 'No minimum order', 'Same product, same size', 'Repeats on every pair', 'No code needed'].map(t => `<span>${t}</span>`).join('')}`;
    $('#marquee').innerHTML = `<div>${row}</div><div aria-hidden="true" inert>${row}</div>`;
  } else $('#marquee').hidden = true;
  $('#learnMenu').innerHTML = LEARN.map(l => `<a href="#${l}">${PAGES[l].nav}</a>`).join('');
  const col = (title, links) => `<div><h2>${title}</h2>${links.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</div>`, nav = ids => ids.map(i => [i, PAGES[i].nav]);
  $('#footer').innerHTML = `<div class="cols"><div class="id"><a class="logo" href="#shop" aria-label="CerulixLabs home">${mark}</a><div class="use"><h2>${icon('info')}Cosmetic use</h2><p>CerulixLabs products are cosmetics for external use. They are not drugs, are not for injection or ingestion, and are not intended to diagnose, treat, cure or prevent any disease.</p></div></div>
    ${col('Products', [['shop', 'All products'], ...(live ? [['offer', 'Buy one, get one']] : []), ['wholesale', 'Wholesale']])}${col('Company', [['about', 'About'], ['contact', 'Contact']])}${col('Learn', nav(LEARN))}${col('Support', [...nav(['faq', 'shipping', 'returns']), ['saved', 'Saved items']])}${col('Legal', nav(['terms', 'privacy', 'disclaimer']))}</div>
    <div class="base"><p class="pay">We accept ${CONFIG.payments.map(p => `<span>${p}</span>`).join('')}</p><p>${icon('truck')}Tracked shipping, US only</p></div>
    <p class="legal">© ${new Date().getFullYear()} ${CONFIG.legalName || CONFIG.brand}. All rights reserved.${[CONFIG.address, CONFIG.phone, CONFIG.email].filter(Boolean).map(x => ' · ' + x).join('')}</p>`;
  $('#storage').hidden = store.seenNotice();
}

/* ---------- routing: #slug opens a product, #page opens a page ---------- */
const routes = { shop, offer, saved, wholesale: () => form('wholesale'), contact: () => form('contact') };
let current = null; const scrolls = {};
function render(id) {
  const p = store.bySlug.get(id);
  if (p) product(p); else if (routes[id]) routes[id](); else text(id);
  document.title = `${p?.name ?? PAGES[id]?.nav ?? { offer: 'Buy one, get one', saved: 'Saved', wholesale: 'Wholesale', contact: 'Contact' }[id] ?? 'Peptide skincare'} | ${CONFIG.brand}`;
  $$('header nav a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
function route() {
  let id = decodeURIComponentSafe(location.hash.slice(1)) || 'shop';
  if (!store.bySlug.has(id) && !Object.hasOwn(routes, id) && !Object.hasOwn(PAGES, id)) id = 'shop';
  bagEl.close(); finder.close(); closeMenu();
  if (id === current) { scrollTo(0, 0); return; }
  const first = current === null; if (!first) scrolls[current] = route.y ?? 0;
  const back = route.back; route.back = false; current = id;
  const go = () => { render(id); if (!first) { scrollTo({ top: back ? scrolls[id] ?? 0 : 0, behavior: 'instant' }); view.focus({ preventScroll: true }); } };
  if (!first && document.startViewTransition && !calm.matches) document.startViewTransition(go); else go();
}
const decodeURIComponentSafe = s => { try { return decodeURIComponent(s); } catch { return ''; } };
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { clearTimeout(route.t); route.t = setTimeout(() => { route.y = scrollY; }, 60); }, { passive: true });
addEventListener('popstate', () => { route.back = !route.clicked; route.clicked = false; });
addEventListener('hashchange', route);

/* ---------- events ---------- */
const closeMenu = () => { $('#learnMenu').hidden = true; $('#learnBtn').setAttribute('aria-expanded', 'false'); };
document.addEventListener('click', e => {
  const t = e.target.closest('a,button'); if (!e.target.closest('.menu')) closeMenu();
  if (!t) { if (e.target === bagEl || e.target === finder) e.target.close(); return; }
  if (t.matches('a[href^="#"]')) {
    route.clicked = t.getAttribute('href') !== location.hash; route.y = scrollY;
    if (t.dataset.size) wantedSize = t.dataset.size;
    if (t.dataset.goCat) { catalog.cat = t.dataset.goCat; catalog.q = ''; }
    if (!route.clicked) route();
  }
  if (t.dataset.save) say(store.toggleSaved(t.dataset.save) ? 'Saved' : 'Removed from saved');
  if (t.dataset.add && store.add(t.dataset.add, t.dataset.label)) openBag();
  if (t.dataset.cat) { catalog.cat = t.dataset.cat; results(); }
  if ('clear' in t.dataset) { Object.assign(catalog, { q: '', cat: 'all' }); $('#q').value = ''; results(); $('#q').focus(); }
  if (t.dataset.line) store.setQty(t.dataset.line, t.dataset.label, Number(t.dataset.qty));
  if ('close' in t.dataset) t.closest('dialog').close();
  if (t.id === 'pay') pay(t);
});
$('#bagBtn').onclick = openBag;
$('#finderBtn').onclick = () => { paintFinder(); finder.showModal(); };
$('#learnBtn').onclick = e => { const m = $('#learnMenu'); m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', !m.hidden); };
$('.menu').addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); $('#learnBtn').focus(); } });
$('#searchBtn').onclick = () => {
  if (current !== 'shop') { route.clicked = true; route.y = scrollY; history.pushState(null, '', '#shop'); current = 'shop'; render('shop'); }
  $('#bar').classList.add('open'); $('#q').focus({ preventScroll: true }); $('.shop').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
};
$('#storageOk').onclick = () => { store.dismissNotice(); $('#storage').hidden = true; };
store.subscribe(() => { paintBag(); if (current === 'saved') saved(); });

frame(); paintBag(); route();
