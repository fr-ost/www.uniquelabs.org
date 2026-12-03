import type { InsightInput } from "./schema";

/**
 * Insights hub articles (/insights/<slug>), newest first is automatic.
 *
 * The three posts below are DRAFTS. They render in development only and never
 * reach the live site, the sitemap or the RSS feed. Before publishing one:
 *   1. Replace every [TEAM INPUT: ...] marker with the team's own experience,
 *      or delete the sentence. The build refuses a published post that still
 *      has a marker.
 *   2. Confirm the author is the person who will stand behind the post.
 *   3. Set datePublished to the real publishing day and remove `draft: true`.
 *
 * Template:
 * {
 *   slug: "my-post",                    // → /insights/my-post
 *   title: "Question or clear promise",
 *   description: "140 to 155 characters for search results and cards.",
 *   author: "team-member-slug",
 *   datePublished: "2026-12-03",
 *   dateModified: "2026-12-03",
 *   tags: ["KOL marketing"],
 *   servicePages: ["kol-marketing"],
 *   products: [],
 *   draft: true,
 *   body: `Intro paragraph.\n\n## A question as a section heading?\n\nAnswer first, then detail.`,
 * },
 */
export const insights: InsightInput[] = [
  {
    slug: "how-to-vet-crypto-kols",
    title: "How to vet crypto KOLs before you pay them: a practical checklist",
    description:
      "A plain checklist for vetting crypto KOLs before you pay: audience quality, engagement, past paid posts, disclosure, pricing and how to measure the work.",
    author: "abrar-hossain-ayan",
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    tags: ["KOL marketing", "Influencer marketing", "Checklist"],
    servicePages: ["kol-marketing", "koc-marketing"],
    draft: true,
    body: `Paying a key opinion leader (KOL) to talk about your project can work well. It can also burn your budget on fake followers and a single post nobody reads. The difference is almost always made before the payment, in the vetting.

This checklist is the order we suggest working through. Each step is quick on its own. Together they filter out most of the accounts that would waste your money.

[TEAM INPUT: one or two sentences on how many KOL campaigns Unique Labs has run or joined, in what years, with a link to a public example if one exists.]

## What is a crypto KOL, and how is a KOC different?

A KOL is an account with a large audience that people follow for opinions on crypto: market calls, project reviews, threads and news. A key opinion consumer (KOC) is a smaller account, often a real user of the product, whose posts read like a peer's experience rather than an advert.

Many campaigns use both. KOLs bring reach in a short burst. KOCs bring steady, trusted mentions over weeks. The checks below apply to both, but the numbers you accept will differ.

## Does the audience match the people you want?

Start with fit, not size. Read the last 30 to 50 posts and ask simple questions:

- Does this account talk about the same kind of project as yours (DeFi, gaming, infrastructure, memecoins)?
- Do the replies come from people who look like your future users, or from bots and giveaway hunters?
- Which languages and regions do the replies come from? Does that match your launch plan?

A smaller account that speaks to exactly your users is worth more than a large one that speaks to everyone.

## Are the followers and the engagement real?

Fake reach is the most common problem. Look for these warning signs:

- **Sudden jumps in follower count** with no viral post to explain them.
- **Replies that repeat** the same short phrases, emojis or "great project" lines.
- **Likes far higher than replies and reposts**, or the other way round, on post after post.
- **Engagement that does not change** whether the post is good or bad.

Third-party analytics tools can help, but read the replies yourself as well. Ten minutes of reading tells you a lot.

[TEAM INPUT: the tools or signals the team actually uses to spot fake engagement, if any can be named publicly.]

## How did their past paid posts perform?

Ask the KOL for links to three to five past paid posts. Then check them:

- Were they clearly marked as paid or sponsored?
- Did the replies show real interest, questions and follow-up?
- Did the projects they promoted turn out to be legitimate?

An account that promoted several projects that later failed or rugged puts your reputation at risk, even if the KOL did nothing wrong. Your users will see that history too.

## Do they disclose paid content?

Disclosure protects you, the KOL and the audience. Rules differ by country, and platforms have their own policies on paid promotion. As a simple rule, choose KOLs who already mark paid posts clearly, and write disclosure into the brief.

If a KOL asks you to keep a paid post undisclosed, treat it as a red flag about how they will handle your project in other ways.

## What should the brief and the contract cover?

Most problems with KOL deals come from vague agreements. Put these points in writing before any payment:

- The deliverables: how many posts, threads, spaces or videos, and on which dates.
- The key messages and links, plus anything the KOL must not say (price predictions, promises of returns).
- Whether you review drafts before they go live, and how long the review takes.
- How long posts must stay up.
- What happens if a post is late, deleted or off brief.
- How and when payment happens, and whether part of it waits until delivery.

Keep the brief short. Good KOLs know their audience; give them the facts and let them write in their own voice.

## How much should you pay?

There is no fixed price list for KOLs. Prices depend on reach, niche, region, format and timing, and they change with the market. A few principles help:

- Compare price against real engagement, not follower count.
- Ask for a package (for example a thread plus a follow-up post) rather than a single post.
- Avoid paying the whole fee up front to a KOL you have never worked with.
- Be careful with deals paid only in your own token, because they tie the KOL's income to price action.

[TEAM INPUT: how Unique Labs prices KOL campaigns for clients, in general terms only (for example "priced per project"), with no invented figures.]

## How do you measure whether it worked?

Decide what success means before the post goes live. Useful measures include:

- Clicks on a tracked link for each KOL.
- New members in your Discord or Telegram during the campaign window.
- Waitlist sign-ups, wallet connections or testnet actions from each link.
- The quality of replies: real questions are a good sign.

Give each KOL a separate link so you can compare them fairly. After the campaign, keep notes on who delivered. The best KOL list is the one you build from your own results.

## A short checklist to copy

Before you pay any KOL, confirm that:

1. Their audience matches your users and your regions.
2. Their followers and engagement look real when you read the replies.
3. Their past paid posts performed and were disclosed.
4. They have not promoted a string of failed projects.
5. You have a written brief with deliverables, dates and payment terms.
6. Each KOL has a tracked link and you know what you will measure.

If you would like help running a KOL or KOC campaign, see our [KOL marketing](/services/kol-marketing) and [KOC marketing](/services/koc-marketing) services.`,
  },
  {
    slug: "token-launch-marketing-timeline",
    title: "Token launch marketing timeline: what to do before and after TGE",
    description:
      "A step by step token launch marketing timeline: what to prepare months before TGE, what to do in launch week, and how to keep the community after it.",
    author: "nazrul-islam-jibon",
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    tags: ["Token launch", "TGE", "Community"],
    servicePages: ["token-launch-marketing", "community-management", "kol-marketing"],
    draft: true,
    body: `A token generation event (TGE) is the day your token becomes real for the market. Most of the marketing work that decides how it goes happens long before that day, and a lot of the work that decides whether people stay happens after it.

This guide lays out a simple timeline. Treat the weeks as a guide, not a rule. A small project with a tight budget can compress it. A large launch may need more time at each stage.

[TEAM INPUT: one or two sentences on the token launches Unique Labs has supported, with years and public links where possible. No numbers that cannot be checked.]

## What should you do three to six months before TGE?

This is the foundation stage. Nothing here is flashy, but every later step depends on it.

- **Write down who the token is for.** Describe your users in one paragraph: what they do today and why they would hold or use your token.
- **Get the basics right.** A clear website, docs, a short litepaper and a public explanation of tokenomics and vesting.
- **Open your channels.** X, Discord or Telegram, and a blog or docs page for announcements. Post regularly, even if the audience is small.
- **Start building a real community.** Testnets, quests and early access programs work best when they ask for real product use, not just follows and reposts.
- **Plan your security story.** If you have audits, say who did them and link the reports. If not, say when they are planned.

[TEAM INPUT: what the team usually sets up first for a client at this stage.]

## What should happen one to three months before TGE?

Now you turn a quiet project into one that people are waiting for.

- **Run an ambassador or KOC program.** Real users who post about the product over weeks build trust that a single paid post cannot.
- **Line up KOLs and media.** Vet them carefully, agree on dates and write a short brief. See our [guide to vetting crypto KOLs](/insights/how-to-vet-crypto-kols).
- **Prepare your launch content.** Explainer threads, a launch article, short videos, graphics and an FAQ that answers how to buy, where to trade and how vesting works.
- **Agree on the facts.** Listing venues, dates and token details should be final before you announce them. Changing them late hurts trust.
- **Brief your moderators.** Write answers for common questions and a clear process for scams and fake links.

## What should you do in the final two weeks?

This is the countdown. The aim is clarity, not noise.

- Publish the official date, time, venues and contract address through your own channels first.
- Pin a post with the official links and repeat it in Discord and Telegram.
- Warn users about fake tokens and impersonators. Scammers are most active around launches.
- Run AMAs or spaces to answer questions in public.
- Check that your website, docs and claim pages can handle the traffic.

## What happens on launch day?

On the day itself, keep the plan simple and the team available.

- Post the announcement at the agreed time and keep the official links pinned.
- Have moderators online across time zones for the first 24 to 48 hours.
- Share updates as they happen: trading live, claim open, known issues.
- Avoid price talk. Focus on what the token does and what comes next.

[TEAM INPUT: a short, real example of how the team handled a launch day, if one can be shared.]

## What should you do in the first month after TGE?

Many projects go quiet after launch. That is when communities drift away. Use this month to show that the work continues.

- **Publish a roadmap update** with clear next steps and dates you can keep.
- **Give holders something to do:** product features, staking, governance or community programs that need real participation.
- **Keep the ambassador program running** so real users keep talking about the product.
- **Report honestly.** Share progress, and admit problems quickly when they happen.

## How do you know if the launch marketing worked?

Look past launch-day price. Better signs of a healthy launch include:

- Active community members who stay after the first week.
- Real product use: wallets, transactions or users of the feature the token supports.
- Questions in your channels that show people understand the product.
- Partners and creators who keep mentioning you without being paid each time.

Decide on your measures early, before the launch, so you can compare honestly afterwards. Write them down in the same document as your launch plan, and review them with the whole team a week and a month after TGE.

## Common mistakes to avoid

- Announcing dates or venues before they are confirmed.
- Spending most of the budget on a few large KOL posts in launch week.
- Running quests that reward only follows and reposts, which attract bots.
- Going silent after TGE.
- Making promises about price or returns. Do not do it.

## A simple timeline to copy

1. **Three to six months before:** users, website, docs, tokenomics, channels, testnet.
2. **One to three months before:** ambassadors, KOL and media plan, launch content, moderation plan.
3. **Final two weeks:** official details, scam warnings, AMAs, load checks.
4. **Launch day:** announcement, pinned links, moderators online, live updates.
5. **First month after:** roadmap update, holder activities, honest reporting.

If you are planning a launch, our [token launch marketing](/services/token-launch-marketing) and [community management](/services/community-management) services cover each of these stages.`,
  },
  {
    slug: "see-who-doesnt-follow-you-back-on-x",
    title: "How to see who doesn't follow you back on X, and clean up safely",
    description:
      "How to see who doesn't follow you back on X (Twitter), decide who to keep, and unfollow at a safe pace so your account is not restricted.",
    author: "shahriar-ahmed",
    datePublished: "2026-12-03",
    dateModified: "2026-12-03",
    tags: ["X (Twitter)", "Growth", "Chrome extensions"],
    servicePages: ["chrome-extension-development", "digital-marketing"],
    products: ["unfollowx-pro"],
    draft: true,
    body: `Over time, most X (Twitter) accounts end up following hundreds or thousands of accounts that never follow back, have gone quiet or no longer fit what you care about. A cleaner following list makes your feed more useful and can make your profile look more focused.

This guide explains how to find who doesn't follow you back, how to decide who to keep, and how to unfollow without getting your account restricted.

## Why does a clean following list matter?

There are three simple reasons:

- **A better feed.** You see more posts from people you actually want to hear from.
- **A clearer profile.** A following list that matches your interests tells visitors what your account is about.
- **Room to follow new people.** X limits how many accounts you can follow, so clearing old follows gives you room.

A clean list is about quality, not about having a "perfect" follower ratio. Following people who don't follow you back is normal, especially news accounts, brands and people you learn from.

## How can you see who doesn't follow you back on X?

X does not offer a built-in list of non-followers. You have two options.

**Check by hand.** Open your Following list and look for profiles without the "Follows you" label. This works for small accounts but is slow if you follow more than a few hundred people.

**Use a tool.** Browser extensions and apps can scan your following list and show who doesn't follow back. When choosing one, check:

- Does it ask for your X password? It should not need it.
- Does it work in your own signed-in browser, or send your data to its servers?
- Does it have a clear privacy policy?
- Does it control the pace of unfollows, or try to remove everyone at once?

We built [UnfollowX Pro](/products/unfollowx-pro), a free Chrome extension, for this job. It works in your own signed-in X tab, the scan changes nothing on your account, and it shows who doesn't follow you back, who unfollowed you and which accounts have gone quiet.

## How do you decide who to keep?

Before you unfollow anyone, decide what your account is for. Then sort the non-followers into groups:

- **Keep:** news sources, experts, brands you use, friends, and people you learn from.
- **Review:** accounts you followed for one event or campaign, or that changed topic.
- **Remove:** inactive accounts, spam, and accounts you no longer recognise.

Inactive accounts are an easy start. An account that has not posted in months adds nothing to your feed. Many tools let you filter by last post date.

Whitelist the accounts in the Keep group first, so a bulk action cannot remove them by mistake.

[TEAM INPUT: a short tip from the team's own experience of cleaning up project or personal accounts.]

## How fast can you unfollow without getting restricted?

X does not publish exact limits, and they can change. What is clear is that X restricts accounts that follow or unfollow too quickly, because that pattern looks like automation or spam.

To stay safe:

- **Go slowly.** Spread unfollows over hours or days instead of minutes.
- **Use random gaps.** A fixed rhythm looks automated. Small random pauses look human.
- **Take breaks.** Stop for a while after each batch.
- **Set a daily limit,** and keep it lower than you think you need.
- **Stop at the first warning.** If X shows a warning or a temporary limit, stop and wait a day or two.

Good tools build these rules in. UnfollowX Pro, for example, uses random gaps, regular breaks and a daily limit, offers Safe, Balanced and Fast modes, and stops the moment you ask.

## What should you avoid?

- Tools that ask for your X password or full account access you do not need.
- "Unfollow everyone in one click" with no pacing.
- Follow and unfollow loops to gain followers. They annoy people and can get accounts restricted.
- Removing accounts you might want later without keeping a record. Some tools keep a history, so you can follow back anyone you removed by mistake.

## Should you track who unfollowed you?

Knowing who unfollowed you can be useful, but it is easy to read too much into it. People unfollow for many reasons: they cleaned up their own list, changed interests, or left X altogether. Treat it as feedback over time, not as a personal message.

If you notice many unfollows after a certain kind of post, that is worth thinking about. If one person leaves, it usually means nothing. A tool that compares one scan with the next can show who left and who is new, which is enough to spot a pattern without checking every day.

## How often should you clean up?

For most accounts, a check once a month is enough. Busy accounts that follow many people each week may want to check every week or two. Each time, scan first, review the results, whitelist who you want to keep, then unfollow slowly.

## A quick checklist

1. Decide what your account is for.
2. Scan your following list by hand or with a trusted tool.
3. Whitelist the accounts you want to keep.
4. Start with inactive and spam accounts.
5. Unfollow at a slow, human pace with breaks and a daily limit.
6. Stop if X shows any warning.
7. Repeat monthly.

Want to try it? [UnfollowX Pro](/products/unfollowx-pro) is free, with no sign-up. If you need a browser extension built for your own product, see our [Chrome extension development](/services/chrome-extension-development) service.`,
  },
];
