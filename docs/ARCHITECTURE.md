# Architecture

A statically generated Next.js 16 (App Router) site. All content comes from
TypeScript files in `src/content`; there is no database, admin or API.

## Data flow

```
src/content/*.ts  ──▶  src/lib/content/public.ts  ──▶  pages (src/app/(site))
  (authoring format,      (validate → DTOs,             generated at build time;
   typed by schema.ts)     cross-links, sorting)         [slug] pages via
                                                          generateStaticParams
```

- `schema.ts` documents every field. `validate.ts` checks slugs, references,
  dates, URLs and colours; `public.ts` throws at build time if anything is
  wrong, and the unit tests also check that every image exists in `/public`.
- `public.ts` exposes the same async getters the pages use (`getProducts`,
  `getProject`, `getTeam`, `getDepartments`, …) and builds the relationships:
  product ↔ projects, partnerships, milestones and focus areas; projects ↔
  partners; departments ↔ leads and members.
- Detail pages use `generateStaticParams` with `dynamicParams = false`, so
  unknown slugs are real 404s.

## Routes

| Area | Routes |
| --- | --- |
| Pages | `/`, `/about`, `/products`, `/products/[slug]`, `/projects`, `/projects/[slug]`, `/partnerships`, `/partnerships/[slug]`, `/services`, `/team`, `/team/[slug]`, `/journey`, `/contact`, `/privacy`, `/terms` |
| SEO | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/og/[...key]`, `/icon.svg`, `/apple-icon.png` |
| Redirects | `/collaborations/*` → `/partnerships/*` (permanent); retired `/admin`, `/intelligence` → `/` |

## Security

- No user input, forms, cookies, database or third-party scripts.
- Static security headers (`next.config.ts`): CSP (`default-src 'self'`,
  `frame-ancestors 'none'`, `object-src 'none'`), HSTS, nosniff, frame
  denial, referrer and permissions policies.
- Markdown is rendered without raw HTML and with URL allow-listing; JSON-LD
  is escaped; external links use `rel="noopener noreferrer"`.

## Design system

- **Palette**: near-black ink, warm paper surfaces, one signal accent
  (`#ff6b35`) plus gradient glows; quiet status colours.
  `ink-400` is the darkest grey for text (at least 4.5:1); `ink-500` and
  darker are for lines, icons and decoration only.
- **Type**: Sora (display), Inter (text), JetBrains Mono (labels), self-hosted.
  The files in `src/app/fonts` hold only the weights the design uses (see the
  `weight` ranges in `src/app/layout.tsx`): 300 to 600, 400 to 700 and 400 to
  500. Another weight needs a new font file.
- **Identity**: a geometric “U” whose right arm releases a signal-coloured dot.
- **Motion** (`src/components/motion/`, keyframes in `globals.css`): CSS
  entrance animations that move content (transform only) and never start it
  invisible, so the first paint already shows the hero and its headline;
  scroll reveals that never hide content from no-JS visitors or crawlers; a
  reading-progress hairline and the journey line (CSS scroll-driven); CSS
  marquees; a pointer spotlight and card glow. There is no page-transition
  fade and no count-up: numbers (`StatNumber`) are rendered as real text,
  counted from the content files.
  Everything is switched off or simplified for `prefers-reduced-motion`.
- **Motion performance rules** (keep these when adding effects):
  - Scrolling is the browser's own — no scroll library and no `scroll`
    listeners. Use `IntersectionObserver` or CSS scroll-driven animations.
  - Animate only `transform` and `opacity`. No animated `filter: blur`,
    `box-shadow`, `background-position` or layout properties.
  - No `backdrop-filter`, no `filter: blur` and no `mix-blend-mode` over moving
    content. A soft light is a plain gradient (`.aurora`, `.glow-soft`).
  - Nothing large moves without end. While anything moves, the browser blends
    every layer in that area again on every frame. Three drifting lights behind
    the hero once cost slower graphics chips half of their frames.
  - No `mask-image` over moving content: lay a still gradient on top instead
    (`.marquee-group`).
  - No `scroll-behavior: smooth` in the stylesheet: it also slows down Back,
    searching in the page and the Tab key. `smooth-anchors.tsx` switches it on
    for links within a page only.
  - Pointer effects move a fixed-size element with `transform` once per frame
    (see `pointer-glow.tsx`, `spotlight.tsx`); never repaint a gradient or set
    a CSS variable on a container while the pointer moves.
  - Endless animations inside an SVG repaint it every frame — use an HTML
    element instead (see the orbit in `hero-visual.tsx`).
  - Sections with looping decoration include `<PauseOffscreen />`, which
    pauses it while the section is off screen.
  - No animation libraries: there is no `motion` or `lenis` dependency.
  - Blocks move into place when somebody scrolls calmly. From two screens per
    second on they are simply there (`motion/reveal.tsx`); otherwise quick
    scrolling shows an empty page that fills in too late.
  - Do not start above-the-fold content at `opacity: 0` and do not replace
    real numbers with animated counters: both delay the largest paint and
    hide facts from crawlers and AI assistants.
  - `tests/e2e/interaction.spec.ts` checks these rules.
- **Links** between pages use `components/ui/link.tsx`, not `next/link` (the
  linter says so too). Next.js would download every linked page as soon as its
  link scrolls into view; `components/site/page-prefetch.tsx` fetches a page
  when somebody is about to open it.
