# CerulixLabs

A static storefront for topical peptide skincare. Plain HTML, CSS and JavaScript modules: no build step, no dependencies. Host the folder anywhere (GitHub Pages serves it at `/cerulixlabs/`).

```bash
npm start        # http://localhost:4173
npm test         # end-to-end checks (needs Playwright; set AXE=<path to axe-core> for the accessibility scan)
```

| To change | Edit |
| --- | --- |
| Products, prices, sizes, stock, offer eligibility | `js/catalog.js` |
| Offer end date, banners, contact details, payment badges | `js/config.js` |
| Guides, FAQ, policies | `js/pages.js` |
| Colours, type, layout | `css/site.css` (variables at the top) |

## Before launch

- **Checkout** is not connected. Set `checkoutEndpoint` in `js/config.js`. It receives `{ items: [{ slug, size, qty, free }] }` and must return `{ url }`. Look up prices and work out free bottles on the server; never trust the browser for either.
- **Contact and wholesale forms** are not connected. Set `formEndpoint`.
- **Sample content**: products, prices, percentages, shipping promise and policies are placeholders. Match them to what you really sell, have the policies reviewed, then set `draftPolicies: false`.
- Fill in `legalName`, `address`, `email` and `phone`.

## Photos

Every bottle is an original 3D render. After adding or renaming a product:

```bash
pip install bpy pillow
node tools/render/labels.mjs out
python tools/render/render.py out product my-new-slug   # also: hero, heromobile, pair, product all
```

Convert the PNGs to WebP and save them as `img/products/<slug>.webp`.
