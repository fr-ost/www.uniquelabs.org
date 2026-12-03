#!/usr/bin/env node
// SEO and GEO checks against a running site. Usage: node scripts/seo-check.mjs http://localhost:3000
// Uses only built-in Node APIs (fetch, regex parsing). Exits 1 on hard failures.

const base = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");
const DASH = /[–—]/;
const failures = [];
const warnings = [];

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#x2F;/g, "/");
const pick = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1]).trim() : null;
};
const metaContent = (html, attr, name) => {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const a = tag.match(new RegExp(`${attr}="([^"]*)"`, "i"));
    if (a && a[1].toLowerCase() === name.toLowerCase()) {
      const c = tag.match(/content="([^"]*)"/i);
      return c ? decode(c[1]) : "";
    }
  }
  return null;
};
const linkHref = (html, rel) => {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const r = tag.match(/rel="([^"]*)"/i);
    if (r && r[1].toLowerCase() === rel) {
      const h = tag.match(/href="([^"]*)"/i);
      return h ? decode(h[1]) : "";
    }
  }
  return null;
};
const textOf = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
const typesOf = (node, out) => {
  if (Array.isArray(node)) node.forEach((n) => typesOf(n, out));
  else if (node && typeof node === "object") {
    if (node["@type"]) out.push(...[].concat(node["@type"]));
    if (node["@graph"]) typesOf(node["@graph"], out);
  }
  return out;
};
const stringsOf = (node, out) => {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => stringsOf(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((v) => stringsOf(v, out));
  return out;
};
const idsOf = (node, out) => {
  if (Array.isArray(node)) node.forEach((n) => idsOf(n, out));
  else if (node && typeof node === "object") {
    if (node["@id"]) out.push(node["@id"]);
    Object.values(node).forEach((v) => idsOf(v, out));
  }
  return out;
};

async function get(url) {
  const res = await fetch(url, { redirect: "manual" });
  const body = await res.text();
  return { status: res.status, type: res.headers.get("content-type") || "", body };
}

const sm = await get(`${base}/sitemap.xml`);
if (sm.status !== 200) {
  console.error(`sitemap.xml returned ${sm.status}`);
  process.exit(1);
}
const urls = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`# SEO check ${base} (${new Date().toISOString().slice(0, 10)})`);
console.log(`sitemap.xml: ${urls.length} URLs\n`);

const titles = new Map();
let totalLd = 0;
let withWebPage = 0;
for (const loc of urls) {
  const path = new URL(loc).pathname;
  const r = await get(base + path);
  const html = r.body;
  const title = pick(html, /<title>([\s\S]*?)<\/title>/i);
  const desc = metaContent(html, "name", "description");
  const canonical = linkHref(html, "canonical");
  const robots = metaContent(html, "name", "robots");
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]));
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const types = [];
  const ldStrings = [];
  const ids = [];
  let ldOk = true;
  for (const block of ldBlocks) {
    try {
      const data = JSON.parse(block);
      typesOf(data, types);
      stringsOf(data, ldStrings);
      idsOf(data, ids);
    } catch {
      ldOk = false;
    }
  }
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? html;
  const words = textOf(main).split(" ").filter(Boolean).length;
  const kb = Math.round(Buffer.byteLength(html) / 1024);
  const dashIn = [
    title && DASH.test(title) ? "title" : null,
    desc && DASH.test(desc) ? "description" : null,
    ldStrings.some((s) => DASH.test(s)) ? "json-ld" : null,
    DASH.test(textOf(main)) ? "page-text" : null,
  ].filter(Boolean);
  const WEBPAGE_TYPES = ["WebPage", "AboutPage", "ContactPage", "CollectionPage", "ProfilePage", "ItemPage"];
  const hasWebPage = types.some((t) => WEBPAGE_TYPES.includes(t));
  totalLd += ldBlocks.length ? 1 : 0;
  withWebPage += hasWebPage ? 1 : 0;

  console.log(`${path}  [${r.status}] ${kb} KB, ${words} words`);
  console.log(`  title (${title?.length ?? 0}): ${title}`);
  console.log(`  description (${desc?.length ?? 0}): ${desc}`);
  console.log(`  canonical: ${canonical}  robots: ${robots ?? "-"}`);
  console.log(`  H1 x${h1s.length}: ${h1s.join(" / ")}`);
  console.log(`  JSON-LD: ${ldBlocks.length} block(s) ${ldOk ? "parse ok" : "PARSE ERROR"}; types: ${[...new Set(types)].join(", ") || "none"}`);
  if (dashIn.length) console.log(`  dashes in: ${dashIn.join(", ")}`);

  if (r.status !== 200) failures.push(`${path}: status ${r.status}`);
  if (!title) failures.push(`${path}: missing title`);
  else if (titles.has(title)) failures.push(`${path}: duplicate title (also ${titles.get(title)})`);
  else titles.set(title, path);
  if (!canonical) failures.push(`${path}: missing canonical`);
  if (h1s.length > 1) failures.push(`${path}: ${h1s.length} H1s`);
  if (!ldOk) failures.push(`${path}: JSON-LD does not parse`);
  if (robots && /noindex/i.test(robots)) failures.push(`${path}: noindex page is in the sitemap`);
  if (title && title.length > 60) warnings.push(`${path}: title ${title.length} chars`);
  if (desc && (desc.length < 120 || desc.length > 160)) warnings.push(`${path}: description ${desc.length} chars`);
  if (!desc) warnings.push(`${path}: missing description`);
  if (h1s.length === 0) warnings.push(`${path}: no H1`);
  if (!hasWebPage) warnings.push(`${path}: no WebPage node`);
  if (path !== "/" && !types.includes("BreadcrumbList")) warnings.push(`${path}: no BreadcrumbList`);
  if (ldBlocks.length && !ids.includes("https://www.uniquelabs.org/#organization")) warnings.push(`${path}: no organization @id`);
  if (dashIn.length) warnings.push(`${path}: dashes in ${dashIn.join(", ")}`);
}

console.log("");
for (const extra of ["/robots.txt", "/llms.txt", "/llms-full.txt"]) {
  const r = await get(base + extra);
  console.log(`${extra} [${r.status}] ${r.type}`);
  if (extra === "/robots.txt" && r.status !== 200) failures.push("robots.txt not 200");
}
const nf = await get(`${base}/this-page-does-not-exist-${Date.now()}`);
const nfRobots = metaContent(nf.body, "name", "robots");
console.log(`404 test [${nf.status}] robots: ${nfRobots ?? "-"} title: ${pick(nf.body, /<title>([\s\S]*?)<\/title>/i)}`);
if (nf.status !== 404) failures.push(`unknown URL returned ${nf.status}`);

console.log(`\nJSON-LD on ${totalLd}/${urls.length} pages; WebPage node on ${withWebPage}/${urls.length}`);
console.log(`\nWarnings (${warnings.length}):`);
for (const w of warnings) console.log(`  - ${w}`);
console.log(`\nFailures (${failures.length}):`);
for (const f of failures) console.log(`  - ${f}`);
process.exit(failures.length ? 1 : 0);
