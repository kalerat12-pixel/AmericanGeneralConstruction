# CerulixLabs (design concept)

A storefront design study. The brand and all 32 compounds are fictional, nothing is for sale, and checkout is switched off by design. Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

```bash
npm start        # http://localhost:4173
npm test         # end-to-end checks (needs Playwright; set AXE=<path to axe-core> for the accessibility scan)
```

| To change | Edit |
| --- | --- |
| Invented products, prices, sizes | `js/catalog.js` |
| Slogan, offer end date, banners | `js/config.js` |
| Text pages | `js/pages.js` |
| Colors, type, layout | `css/site.css` (variables at the top) |

## Photos

Every vial is an original 3D render.

```bash
pip install bpy pillow
node tools/render/labels.mjs out
python tools/render/render.py out product my-new-slug   # also: hero, heromobile, pair, product all
```

Convert the PNGs to WebP and save them as `img/products/<slug>.webp`.
