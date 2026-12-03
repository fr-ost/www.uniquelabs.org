# Content the team must supply

The site shows nothing for a fact it does not have. Each item below is empty
on the live site today and is waiting for a real answer from the team. Add the
answer to the file named, run `npm test` and `npm run build`, and the page,
the structured data and `/llms.txt` update together.

## 1. Official profiles (highest impact for brand searches)

File: `src/content/company.ts` → `social`

Only LinkedIn is filled in today. Add each account only if it is real and run
by the company:

- [ ] `x`: the company X account (not a team member's account)
- [ ] `telegram`: the company Telegram channel or group
- [ ] `github`: the company GitHub organisation, if it has public work
- [ ] `crunchbase`: the Crunchbase company page (create one, see the offsite checklist)
- [ ] `chromeWebStore`: the Chrome Web Store developer page that lists all the extensions
- [ ] `productHunt`: the Product Hunt company or maker page, if one exists

Each filled profile appears in the footer, in the Organization `sameAs` list
and in `/llms.txt`. When `x` is set, X cards also get `twitter:site`.

## 2. Team bios

File: `src/content/team.ts`

The five profile pages have about 30 words each. For each person, add facts
they confirm themselves:

- [ ] Abrar Hamim: `shortBio`, `bio`, `focusAreas`, `links.linkedin`
- [ ] Shahriar Ahmed: `shortBio`, `bio`, `focusAreas`, `links.linkedin`
- [ ] Nazrul Islam Jibon: `shortBio`, `bio`, `focusAreas`, `links.linkedin`
- [ ] Mahfuz Allum: `shortBio`, `bio`, `focusAreas`, `links.linkedin`
- [ ] Abrar Hossain Ayan: `shortBio`, `bio`, `focusAreas`, `links.linkedin`

Good bio facts: what the person does at Unique Labs, since when, what they
worked on before, and public work they can link to. No invented titles,
awards or numbers.

## 3. Partner proof

File: `src/content/partnerships.ts` → each partner's `proofUrl`

No partner has a proof link yet. For each partner where a public campaign post
exists (an announcement, a thread, an ambassador listing), add its URL. The
partner card then shows a "View campaign" link. Start with the 38 Tier 1
partners. Also keep `partnersUpdated` current when the list changes.

## 4. Case studies

File: `src/content/projects.ts`

- [ ] Replace or delete the `case-study-template` entry (it is unpublished).
- [ ] Add real case studies only with the client's permission. Fill
      `problem`, `approach`, `results` (each with a public `sourceUrl` when
      possible) and `servicePages`, then set `published: true`.

The team said results exist but are not shown publicly. A case study can
still describe the work without numbers, or use only numbers the client has
published.

When the first one is published, `/projects` becomes indexable, joins the
sitemap and returns to the footer automatically.

## 5. Insight drafts

File: `src/content/insights.ts`

Three drafts are written. Each `[TEAM INPUT: ...]` marker needs a real answer,
or the sentence should be deleted:

**How to vet crypto KOLs before you pay them** (author: Abrar Hossain Ayan, please confirm)
- [ ] How many KOL campaigns Unique Labs has run or joined, in which years, with a public example
- [ ] The tools or signals the team uses to spot fake engagement
- [ ] How Unique Labs prices KOL campaigns, in general terms

**Token launch marketing timeline** (author: Nazrul Islam Jibon, please confirm)
- [ ] The token launches Unique Labs has supported, with years and public links
- [ ] What the team sets up first for a client three to six months before TGE
- [ ] A real launch-day example that can be shared

**How to see who doesn't follow you back on X** (author: Shahriar Ahmed, please confirm)
- [ ] A short tip from the team's own experience of cleaning up accounts

Then set the real `datePublished` and remove `draft: true`. The build refuses
a published post that still has a marker. Ten more topics are listed in
`CONTENT_PLAN.md`.

## 6. Press

File: `src/content/company.ts` → `contact.emails.press`

- [ ] A dedicated press email, if the team wants one (the press page uses
      contact@uniquelabs.org until then)
- [ ] Links to real press coverage or interviews, if any exist (none are shown today)

## 7. Search console verification

Vercel → Project → Settings → Environment Variables (Production):

- [ ] `GOOGLE_SITE_VERIFICATION`: the code from Google Search Console (HTML tag method, content value only)
- [ ] `BING_SITE_VERIFICATION`: the code from Bing Webmaster Tools

Redeploy after adding them. Nothing is rendered while they are empty.

## 8. Facts that would strengthen the entity (optional)

Only if they are true and the team is happy to publish them:

- [ ] Registered legal name, if it differs from "Unique Labs"
- [ ] Exact founding date (only the year, 2019, is shown today)
- [ ] Team size

## 9. Legal review

File: `src/content/site.ts`

- [ ] Have the Privacy Policy and Terms of Use reviewed, ideally by counsel,
      and update `privacyUpdated` and `termsUpdated` when they change.
