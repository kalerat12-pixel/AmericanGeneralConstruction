# Design direction

**Positioning:** premium DTC — the lid is a small part, so the site sells the
*brand moment*: big type, generous whitespace, product imagery that shows the logo
where the sip starts.

- **Type:** Inter Variable (self-hosted), tight tracking on display sizes,
  balanced headings, 15–20 px body.
- **Palette:** warm paper (`#FAFAF7`) and sand neutrals, near-black ink (`#0E0F11`),
  one bold accent — Signal Red `#D6361C` (≥ 4.5:1 with white text). Tokens live in
  `src/app/globals.css` (`@theme`).
- **Components:** pill buttons (ink primary, accent for checkout), 24–32 px radius
  cards with hairline rings, consistent form fields with visible focus rings.
- **Motion:** subtle fade-up on load and CSS scroll-driven reveals (no JS), all
  disabled under `prefers-reduced-motion`.
- **Trust:** secure checkout, proof-before-print, satisfaction guarantee and
  Made in USA badges in the footer, pricing and checkout summary.
- **Performance:** three.js loads only when a 3D view is opened; hero is an
  optimized image. Lighthouse (mobile) 96+ on all categories for `/`, `/design`, `/contact`.
