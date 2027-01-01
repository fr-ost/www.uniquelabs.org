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

Everything is built from the logo, a "U" and a ball. The rules below keep new
pages in the same family.

- **Three tones** (`globals.css`): `tone-ink` (dark), `tone-paper` (light) and
  `tone-signal` (orange). A tone sets the colours, and components only use the
  names `surface`, `card`, `raised`, `fg`, `fg-2`, `fg-3`, `line` and `accent`.
  So every component works on every tone. Orange always carries dark text:
  white is not readable on it. `tests/unit/design-tokens.test.ts` checks the
  contrast of all of them.
- **Sections are cups**: `tone-… cup` gives a section round bottom corners that
  show the colour of the next one. Most pages go dark (`PageHero`), light,
  one orange block (`ClosingCta`), dark footer.
- **The "U"** is the shape of portraits (`.portrait`), pictograms
  (`visuals/pictograms.tsx`) and the large mark. **The ball** is the only
  accent: the full stop of a headline (`Headline`), the dot under the open page
  in the menu, bullets in lists, the stage of a product.
- **Type**: Sora 600 for headings and Inter 400 to 600 for text, self-hosted.
  The files in `src/app/fonts` hold only those weights. Another weight needs a
  new font file.
- **What we leave out**: small labels in capitals above headings, numbers on
  things that are not steps, glows and shadows, cards around everything, and
  arrows on links. Only a link that opens another website has an arrow.
- **The cup of coins** on the home page (`visuals/cup/`): partner logos fall
  into the "U" of the logo. `record.ts` runs the fall once, at build time, and
  writes it down as CSS keyframes, so it starts with the first paint and needs
  no script. When somebody touches the coins, `engine.ts` is loaded and takes
  over, until they have come to rest again. Which partners are in it:
  `homeCoins` in `src/content/partnerships.ts`.
- **Pictures** go through `MediaImage` or `PartnerLogo`, never through the
  `Image` component of `next/image`: that one runs in the browser again for
  every picture. The finished `<img>` comes from the server. A part that needs
  the browser gets its pictures from the server as well (see `screenshots.tsx`
  and `screenshot-gallery.tsx`). `priority` is for the main picture of a page
  only; it is then fetched together with the page.
- A product's picture has the same `sizes` on the card and on its page, so a
  phone that has shown the card already has the picture of the page.
- **Icons** are in `ui/icons.tsx`, as plain SVG. Icon packages render each icon
  in the browser again.
- **Motion: the page moves when you do.** It is one idea everywhere: the ball of
  the logo on its way through the page. Everything rests in the place it has in
  the finished page, plays when somebody gets to it, answers to the mouse and to
  taps, and rests again. Nothing waits hidden for its entrance, so
  without scripts, on paper, and for people who prefer no motion the page is
  simply finished.

  | What happens | Where | In `src/components` |
  | --- | --- | --- |
  | Coins fall into the cup, can be pushed and thrown | Home | `visuals/cup/` |
  | Build, Launch, Grow set each other off, and can be played with | Home, `/services` | `visuals/toys/` |
  | The full stop hops over the words (`Headline`) | every headline | `motion/headline-ball.ts` |
  | Logos spin like coins | Home, `/partnerships` | `motion/coins.ts` |
  | Pictures lean towards the mouse (`data-tilt`) | products, large pictures | `motion/tilt.ts` |
  | The ball bounces through the years, and to the one somebody points at | Home | `motion/journey.ts` |
  | Digits roll into place (`data-roll`) | `StatNumber`, years | `motion/numbers.ts` |
  | The letters of the large name jump, and the ball of the large logo | end of every page | `motion/letters.ts`, `motion/closing-ball.ts` |
  | Filtered products glide to their new places | `/products` | `sections/product-directory.tsx` |
  | The ball runs down the line with the reader (`.track`) | `/journey`, Home on phones | `globals.css` |
  | A rolling ball draws the line above a block (`.ruled`) | principles, services, text pages | `globals.css` |
  | Product cards stand up (`.rise`), statements light up word by word (`Spoken`) | Home, About | `globals.css` |
  | Portraits take on colour, on phones also while somebody swipes | Home, Team, About | `globals.css` |

  What follows the scroll is CSS (`animation-timeline: view()` or
  `position: sticky`). What plays or answers is a script: `site/alive.tsx`
  fetches `motion/conductor.ts` once the page has loaded, and the conductor sets
  up everything it finds on the page, again after every change of page. New
  effects belong there. Each one is a small file that returns how to stop it.
  Before printing, the conductor finishes whatever is moving.
- **Numbers** (`StatNumber`) are real text, counted from the content files. The
  digits that roll only lie on top of them for a moment.
- **Motion performance rules** (keep these when adding effects):
  - Scrolling is the browser's own: no scroll library and no `scroll`
    listeners. Use `IntersectionObserver` or CSS scroll-driven animations.
  - Standing still costs nothing. A clock (`requestAnimationFrame`) runs only
    while something moves and is on the screen, and stops by itself.
  - What starts by itself is over within five seconds. It plays again only when
    the visitor does something.
  - Animate only `transform` and `opacity`. No animated `filter: blur`,
    `box-shadow`, `background-position` or layout properties. The one exception
    is `grayscale` on portraits, which is cheap as long as nothing is blended
    with them.
  - No `backdrop-filter`, no `filter: blur` and no `mix-blend-mode` over moving
    content.
  - Nothing large moves without end. While anything moves, the browser blends
    every layer in that area again on every frame. Three drifting lights behind
    the hero once cost slower graphics chips half of their frames.
  - No `mask-image` over moving content: lay a still gradient on top instead.
  - No `scroll-behavior: smooth` in the stylesheet: it also slows down Back,
    searching in the page and the Tab key. `smooth-anchors.tsx` switches it on
    for links within a page only.
  - Pointer effects move a fixed-size element with `transform` (the ball in
    `site-header.tsx`); never repaint a gradient or set a CSS variable on a
    container while the pointer moves.
  - Endless animations inside an SVG repaint it every frame: use an HTML
    element instead.
  - `view()` follows the nearest scroll area, and `overflow: hidden` makes an
    element one, although nobody can scroll it: movements inside it stand still.
    Use `overflow: clip`, or name the timeline on the frame (`.move-mark`). A
    ball with `position: sticky` stops in the same way.
  - Two things that belong together, like a line and the ball that draws it, need
    one named timeline. In `animation-range`, a percentage depends on the height
    of the block: use `vh` if blocks of different heights shall move at the same
    place of the screen (`.ruled`).
  - A part of an SVG that moves gets `will-change: transform`. Otherwise the
    whole drawing is drawn again on every frame of the scroll. Drawings with many
    moving parts are a canvas on top of the finished SVG (`visuals/toys`).
  - Blocks with `content-visibility: auto` (the partner list) cut off whatever
    leaves them: movements have to stay inside.
  - The time of a frame can be earlier than `performance.now()` in the event that
    started the clock: never let the time that has passed be less than zero.
  - No animation libraries: there is no `motion` or `lenis` dependency.
  - Do not start content at `opacity: 0` and do not count real numbers up from
    zero: both delay the largest paint and hide facts from crawlers and AI
    assistants, and quick scrolling shows an empty page.
  - No `inert` on `#main` while the menu is open: it restyles the whole page
    and the menu opens late. `aria-hidden` and a focus loop do the same job.
  - `tests/e2e/interaction.spec.ts` checks these rules.
- **Links** between pages use `components/ui/link.tsx`, not `next/link` (the
  linter says so too). Next.js would download every linked page as soon as its
  link scrolls into view; `components/site/page-prefetch.tsx` fetches a page,
  and its main picture, when somebody is about to open it.
