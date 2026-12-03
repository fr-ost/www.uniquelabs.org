# Off-site checklist

Search engines and AI assistants trust what other sites say about a company
as much as what its own site says. These steps happen outside the codebase.
Use the same name, description and facts everywhere. Copy them from the
press page (`/press`) so every profile matches the site.

**Standard facts to reuse**

- Name: Unique Labs (also written UniqueLabs)
- One line: Web3 growth agency and Chrome extension studio based in Dhaka, Bangladesh, founded in 2019.
- Website: https://www.uniquelabs.org
- Email: contact@uniquelabs.org
- Address: #942, Shakila Tower, Ashkona (Uchartek Water Pump Road), Dakshinkhan, Dhaka 1230, Bangladesh
- Logo: https://www.uniquelabs.org/brand/logo-512.png

## Right after the deploy

- [ ] **Google Search Console**: add the `https://www.uniquelabs.org` property,
      verify it (env var `GOOGLE_SITE_VERIFICATION`), submit `/sitemap.xml`,
      and request indexing for `/`, `/about`, `/press` and the eight service pages.
- [ ] **Bing Webmaster Tools**: import from Search Console or verify with
      `BING_SITE_VERIFICATION`, submit the sitemap. Bing results feed
      ChatGPT search and Copilot.
- [ ] **IndexNow**: run `npm run indexnow` once after the first deploy (the
      GitHub workflow then runs it after every production deployment).
- [ ] **Rich results test**: check `/`, a product page and a service page at
      search.google.com/test/rich-results. Fix anything it reports.

## Profiles to create or update

Add each URL to `company.social` once it exists (see `CONTENT_TODO.md`).

- [ ] **LinkedIn** (exists): make sure the website, description, address and
      logo match the standard facts.
- [ ] **X**: a company account with the website in the bio and the standard
      one-line description.
- [ ] **Crunchbase**: create the company profile with the standard facts,
      founders and website.
- [ ] **Google Business Profile**: only if the Dhaka office receives visitors
      or the team wants local search. Use the exact address above.
- [ ] **Chrome Web Store**: make sure every extension lists Unique Labs as the
      developer, links to https://www.uniquelabs.org, and links back to its
      product page on the site.
- [ ] **GitHub**: an organisation page with the website and description, if
      the company has public code.
- [ ] **Product Hunt**: launch or claim the extensions under one maker
      profile, if the team plans launches.
- [ ] **Telegram**: put the website in the channel description.

## Earned mentions

Mentions on trusted sites are the strongest signal. Do not buy links.

- [ ] Ask partners to link to https://www.uniquelabs.org from their
      ambassador, partner or campaign announcements, where they already list partners.
- [ ] When an extension is featured or reviewed, ask for a link to its product
      page on the site, not only to the Chrome Web Store.
- [ ] Pitch the insights articles (once published) to Web3 newsletters and
      communities where they genuinely help.
- [ ] Answer questions on X, Reddit and Telegram groups as the team, with a
      link only when it truly answers the question.
- [ ] Keep a list of real press coverage and add it to the press page.

## Wikidata (later)

Create a Wikidata item only when there is independent coverage to cite.
Self-sourced items get deleted. When it exists, add the URL to
`company.social` as another `sameAs` profile.

## Every quarter

- [ ] Run the prompts in `AI_VISIBILITY_PROMPTS.md` and record the answers.
- [ ] Check Search Console and Bing for errors, and for queries that bring
      visitors to pages that do not answer them well.
- [ ] Update `partnersUpdated`, product `updatedAt` and service page
      `updatedAt` dates when the content changes.
- [ ] Check that every profile above still matches the standard facts.
