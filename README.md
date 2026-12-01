# Landing page concepts — Clinic, Café, SaaS, in two packages

Three concept landing pages for invented businesses, each built around one conversion goal, and each in **two packages**:
**Basic** (fast, focused, one clear call to action) and **Premium** (the same content plus animation, pop-ups and interactive tools).
Static HTML, CSS and JavaScript with no framework and no build step, designed mobile-first.

| Premium page | What it adds |
|---|---|
| [`/molarbay-premium/`](molarbay-premium/) | Booking wizard in a pop-up, whitening before/after slider, cost calculator, flip cards, testimonial carousel, quick-answer chat, exit offer |
| [`/oven-bean-premium/`](oven-bean-premium/) | Pickup ordering with a cart drawer, build-your-coffee tool, horizontal scroll story, live batch countdown, mouse parallax scene (EN/RO) |
| [`/paywren-premium/`](paywren-premium/) | Live invoice demo (draft → paid), time-saved calculator, sticky scroll storytelling, animated mesh background, sign-up wizard |

The Premium pages share one small effects library, [`shared/fx.js`](shared/fx.js) + [`shared/fx.css`](shared/fx.css): accessible modals (focus trap, Escape), toasts, custom cursor, magnetic buttons, 3D tilt, counters, canvas confetti, exit intent, lazy word-by-word headings, and pausing of off-screen animations. GSAP (ScrollTrigger, SplitText, Flip) loads on the first scroll, so it never delays the first paint. Every effect switches off with `prefers-reduced-motion`.

| Page | Business | Conversion goal | Highlights |
|---|---|---|---|
| [`/molarbay/`](molarbay/) | Molarbay Dental (dental clinic) | Appointment requests | Upfront price table, service cards that pre-fill the form, opening-hours-aware validation, illustrated team (SVG) |
| [`/oven-bean/`](oven-bean/) | Oven & Bean / Cuptor & Bob (bakery-café) | Table reservations | Full English/Romanian switch (`?lang=`), prices and dates via `Intl`, accessible tabbed menu, time slots built from opening hours |
| [`/paywren/`](paywren/) | Paywren (invoicing SaaS) | Free sign-ups | Product mockup built in HTML/CSS, GSAP ScrollTrigger steps, monthly/annual pricing switch, comparison table |

> **All three are concept projects.** The businesses, people, prices, testimonials and addresses are fictional and marked as such on every page. Forms are demos: nothing is sent or stored.

## Lighthouse (mobile, local server with compression)

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Molarbay | 97–99 | 100 | 100 | 100 |
| Oven & Bean | 98–99 | 100 | 100 | 100 |
| Paywren | 93–96 | 100 | 100 | 100 |
| Molarbay Premium | 90–92 | 100 | 100 | 100 |
| Oven & Bean Premium | 97 | 100 | 100 | 100 |
| Paywren Premium | 81–83 | 100 | 100 | 100 |
| Index | 96–98 | 100 | 100 | 100 |

Ranges come from repeated runs (Lighthouse 12, simulated mid-range phone). To be re-measured on the live URL.

## Stack and decisions

- **No framework.** Each page is one HTML file, one stylesheet and one small script.
- **Fonts self-hosted** (`.woff2`, SIL OFL, from Fontsource): Manrope + Inter, Fraunces + Work Sans (with Romanian diacritics), Space Grotesk + Inter.
- **No third-party requests on load.** Illustrations are inline SVG, and the OpenStreetMap embed loads only when the visitor clicks “Show map”.
- **GSAP + ScrollTrigger** (Paywren only) are served from `paywren/vendor/` and loaded on the first scroll, so they never delay the first paint. Hero animations are plain CSS.
- **Strict CSP** in `_headers` (no inline scripts or styles; `frame-src` only for OpenStreetMap).
- **Accessibility:** skip links, keyboard-friendly menu (Escape closes it), WAI-ARIA tabs and switch, an error summary with links to each field, `prefers-reduced-motion` respected everywhere.
- **SEO:** unique titles and descriptions, Open Graph images (1200×630), JSON-LD (`Dentist`, `CafeOrCoffeeShop` + `Bakery`, `SoftwareApplication`), `hreflang` for the bilingual page, sitemap and robots.

## Run locally

```bash
npm install           # only needed for the helper scripts (sharp for icons)
npm run serve         # http://localhost:8792 — applies the real headers from _headers
```

`scripts/icons.mjs` regenerates the `apple-touch-icon.png` files from each `favicon.svg`.

## Deploy

Cloudflare Pages, project name `landing-pages-concepts`, build command empty, output directory `/`.
`node_modules/`, `scripts/` and `package*.json` are not needed on the server.

---

Designed and built by Cristian Costea with the help of an AI coding assistant; the decisions and the testing are his.
