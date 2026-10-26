// Tell Bing (and the other IndexNow engines: Yandex, Seznam, Naver…) which URLs changed, so new pages show up
// in Bing — and therefore ChatGPT search and Copilot — within days instead of weeks.
//
// Run it once AFTER the new build is live on reluxelectric.com (the engines fetch the key file from the site):
//   node scripts/indexnow.mjs            -> submits every URL in the live sitemap
//   node scripts/indexnow.mjs --dry-run  -> only prints what would be sent
//
// The key file public/<KEY>.txt must be deployed with the site (it is copied into out/ by the build).
const KEY = "fb14f7b7d2ffbaf44b6a559e3be01e7f";
const HOST = "reluxelectric.com";
const SITE = `https://${HOST}`;
const dryRun = process.argv.includes("--dry-run");

async function main() {
  const keyRes = await fetch(`${SITE}/${KEY}.txt`);
  const keyText = keyRes.ok ? (await keyRes.text()).trim() : "";
  if (keyText !== KEY) {
    console.error(`Key file ${SITE}/${KEY}.txt is not live yet (status ${keyRes.status}). Deploy first, then run this again.`);
    process.exit(1);
  }

  const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => u.startsWith(SITE));
  console.log(`${urls.length} URLs from ${SITE}/sitemap.xml`);
  if (dryRun) {
    console.log(urls.slice(0, 10).join("\n"), urls.length > 10 ? `\n… and ${urls.length - 10} more` : "");
    return;
  }

  // IndexNow accepts up to 10,000 URLs per request
  for (let i = 0; i < urls.length; i += 10000) {
    const batch = urls.slice(i, i + 10000);
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: batch }),
    });
    // 200 = received, 202 = accepted (key check pending); anything else is an error
    console.log(`Submitted ${batch.length} URLs -> HTTP ${res.status} ${res.statusText}`);
    if (res.status >= 400) console.log(await res.text());
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
