#!/usr/bin/env node
/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others)
 * which pages changed, so they can recrawl them quickly. Google does not use
 * IndexNow; it reads the sitemap.
 *
 * The key is the file public/<32 hex chars>.txt, served at the site root.
 *
 * Usage:
 *   npm run indexnow                       # every URL in the live sitemap
 *   npm run indexnow -- /press /about      # only these paths
 *   npm run indexnow -- --dry-run          # print what would be sent
 *   SITE_URL=https://www.uniquelabs.org npm run indexnow
 *
 * Built-in Node only (no dependencies). Never sends anything for preview
 * deployments: run it only against the production site.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = (process.env.SITE_URL ?? "https://www.uniquelabs.org").replace(/\/+$/, "");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((a) => !a.startsWith("--"));

const keyFile = readdirSync(path.join(root, "public")).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) {
  console.error("No IndexNow key file (public/<32 hex characters>.txt) found.");
  process.exit(1);
}
const key = readFileSync(path.join(root, "public", keyFile), "utf8").trim();
if (`${key}.txt` !== keyFile) {
  console.error(`The key file ${keyFile} must contain exactly its own name without .txt.`);
  process.exit(1);
}

async function sitemapUrls() {
  const res = await fetch(`${site}/sitemap.xml`);
  if (!res.ok) throw new Error(`GET ${site}/sitemap.xml returned ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const urlList = paths.length > 0 ? paths.map((p) => new URL(p, `${site}/`).toString()) : await sitemapUrls();
const host = new URL(site).host;
const body = { host, key, keyLocation: `${site}/${keyFile}`, urlList };

if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}

// The key file must be live before engines will accept the ping.
const keyCheck = await fetch(body.keyLocation);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== key) {
  console.error(`The key file is not live at ${body.keyLocation} yet. Deploy first, then run this again.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
// 200 and 202 both mean accepted.
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URL(s)`);
if (res.status !== 200 && res.status !== 202) process.exit(1);
