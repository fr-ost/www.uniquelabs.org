# SEO and GEO fix plan: repo map

Branch: `seo-geo-fixes`. Where each system lives before any change (Phase 0).

| System | Location | Notes |
|---|---|---|
| Metadata helper | `src/lib/seo/metadata.ts` (`pageMetadata`, `clampDescription`, `absoluteUrl`) | Every page calls `pageMetadata()` from its `generateMetadata` |
| Title template, site description, keywords, verification | `src/content/site.ts` (`seo.titleTemplate`), read in `src/app/(site)/layout.tsx` | Template is `"%s — Unique Labs"` (em dash) |
| Root layout | `src/app/layout.tsx` | Fonts, `metadataBase`, viewport |
| JSON-LD builders | `src/lib/seo/json-ld.ts` | Organization, WebSite, Service, FAQPage, ItemList, SoftwareApplication, Person, BreadcrumbList |
| JSON-LD output | `src/components/seo/json-ld-script.tsx`; `src/components/ui/breadcrumbs.tsx` also emits its own BreadcrumbList | Several separate script blocks per page today |
| Sitemap | `src/app/sitemap.ts` + `src/lib/seo/last-modified.ts` (git dates) | |
| robots | `src/app/robots.ts` | Allow all, Sitemap line |
| OG images | `src/app/og/[...key]/route.tsx` | Default image path `/og/<page path>` set in `pageMetadata` |
| Company facts | `src/content/company.ts` (typed by `src/content/schema.ts`), turned into DTOs in `src/lib/content/public.ts` | Name, copy, address, email, socials |
| Content data | `src/content/*.ts`: products, service-pages, capabilities, partnerships, team, milestones, projects, principles | Validated at build by `src/lib/content/validate.ts` |
| Pages | `src/app/(site)/**/page.tsx` | All statically generated |
| Hero | `src/components/sections/home-hero.tsx` | `AnimatedHeadline` (word-rise), lede with `animate-fade-up` |
| Stat counter | `src/components/motion/count-up.tsx` | Resets text to 0 after hydration, then counts up |
| Partner components | `PartnerTile` in `src/components/cards/content-cards.tsx`; `PartnerChip` in `src/app/(site)/page.tsx`; `PartnerLogo` in `src/components/ui/partner-logo.tsx`; marquee in `src/components/motion/marquee*.tsx` | |
| Page transition | `src/app/(site)/template.tsx` (`animate-page-in`, opacity) | |
| Animations | `src/app/globals.css` (`@theme` keyframes: fade-up, fade-in, word-rise, page-in) | |
| Tests | `tests/unit` (Vitest), `tests/e2e` (Playwright) | |
