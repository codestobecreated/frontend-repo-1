# Relux Electric MCP server (Cloudflare Worker)

`https://reluxelectric.com/mcp`-ல் ஓடும் ஒரு **read-only** MCP server. AI agents (Claude, ChatGPT போன்றவை) website-ன் public pages-ஐ search பண்ணவும் படிக்கவும் இது உதவுகிறது.

- Backend, API, VPS, database எதையும் தொடாது. Password, API key, secret எதுவும் இல்லை.
- படிப்பது இவற்றை மட்டும்: frontend build உருவாக்கும் `https://reluxelectric.com/site-pages.json` (291 public pages-ன் பட்டியல்), அந்தப் பட்டியலில் உள்ள `.md` pages, மற்றும் `llms.txt`.
- Server card-ஐயும் இதுவே serve செய்கிறது: `https://reluxelectric.com/.well-known/mcp/server-card.json` (MCP Server Cards, SEP-2127). அதனால் server live ஆகும் அதே நேரத்தில்தான் card-ம் live ஆகும்.

| File | என்ன |
|---|---|
| `worker.mjs` | முழு server, ஒரே file. Packages எதுவும் தேவையில்லை. |
| `test.mjs` | Local test: 57 checks (tools, பழைய/புதிய protocol, security). |
| `server-card.json` | Card-ன் reference copy. Test இதை `worker.mjs`-உடன் ஒப்பிட்டுப் பார்க்கும். |
| `wrangler.toml` | Command line-ல் deploy பண்ண (விருப்பம் இருந்தால் மட்டும்). |
| `../scripts/build-mcp-index.mjs` | `npm run build`-ன் போது `out/site-pages.json` உருவாக்கும். |

Tools (எல்லாமே read-only): `search_site`, `get_page`, `list_pages`, `list_charging_stations`, `list_blog_posts`, `get_company_info`. Resources: ஒவ்வொரு page-ம் (`text/markdown`) மற்றும் `llms.txt`.

## Local test

```powershell
npm run build
node mcp-worker/test.mjs out
```

## Live setup: இதே வரிசையில் செய்யவும்

### 1. Frontend push (`site-pages.json` live ஆக வேண்டும்)
Worker இந்த file-ஐ படிக்கிறது, அதனால் முதலில் இது live ஆக இருக்க வேண்டும். Push முடிந்து deploy ஆன பிறகு இதைச் சரிபார்க்கவும்: `https://reluxelectric.com/site-pages.json` திறந்தால் JSON வர வேண்டும்.

### 2. Worker உருவாக்குவது (Cloudflare dashboard)
1. https://dash.cloudflare.com → login → இடது பக்கம் **Workers & Pages** (அல்லது **Compute (Workers)**).
2. **Create** → **Create Worker** (அல்லது "Start with Hello World!").
3. பெயர்: `relux-mcp` → **Deploy**.
4. **Edit code**. Editor-ல் உள்ள sample code-ஐ முழுவதும் நீக்கிவிட்டு, `mcp-worker/worker.mjs`-ன் முழு உள்ளடக்கத்தையும் paste பண்ணவும் → **Deploy**.

### 3. Routes சேர்ப்பது (Worker எந்த URL-களில் ஓட வேண்டும்)
Worker → **Settings** → **Domains & Routes** → **Add** → **Route**. Zone: `reluxelectric.com`. கீழே உள்ள 3 routes-ஐ ஒவ்வொன்றாகச் சேர்க்கவும்:

```
reluxelectric.com/mcp
reluxelectric.com/mcp/*
reluxelectric.com/.well-known/mcp/*
```

இதே page-ல் **workers.dev** மற்றும் **Preview URLs** இரண்டையும் **Disable** பண்ணவும். இதனால் server `reluxelectric.com` வழியாக மட்டுமே கிடைக்கும்.

வேறு எந்த path-ம் இந்த Worker-க்கு வராது. Website-ன் மற்ற pages (`/`, `/about`, `/locations/...`) முன்பு போலவே VPS-லிருந்தே வரும்.

### 4. Rate limit (attack பாதுகாப்பு)
Cloudflare → `reluxelectric.com` → **Security** → **WAF** → **Rate limiting rules** → **Create rule**:
- Rule name: `MCP rate limit`
- If incoming requests match: **URI Path** · **starts with** · `/mcp`
- With the same characteristics: **IP**
- When rate exceeds: **20** requests per **10 seconds** (free plan-ல் 10 seconds மட்டுமே காட்டும்; அது போதும்)
- Then take action: **Block**, duration **10 seconds** → **Deploy**

### 5. Live சரிபார்ப்பு
- `https://reluxelectric.com/.well-known/mcp/server-card.json` → 200, card JSON.
- `https://reluxelectric.com/mcp` browser-ல் திறந்தால் → `405 Method not allowed. Use POST.` இது சரியானதுதான்: MCP POST requests-ஐ மட்டுமே ஏற்கும்.
- Claude Desktop / Claude Code-ல் remote MCP server-ஆக `https://reluxelectric.com/mcp` சேர்த்து, "Chennai-ல் Relux stations எவை?" என்று கேட்டுப் பார்க்கலாம்.

## Code மாற்றினால்
`worker.mjs`-ஐ மாற்றிய பின் `node mcp-worker/test.mjs out` ஓட்டவும். பிறகு dashboard-ல் **Edit code** → paste → **Deploy**. Card மாறியிருந்தால் `server-card.json`-ஐயும் update பண்ணவும் (test அதைக் கண்டுபிடித்துச் சொல்லும்).

புது blogs அல்லது stations-க்கு எதுவும் செய்ய வேண்டியதில்லை. Frontend deploy ஆன பிறகு 10 நிமிடத்துக்குள் Worker புதிய `site-pages.json`-ஐ தானாக எடுத்துக்கொள்ளும்.

## நிறுத்த வேண்டுமென்றால்
Worker → Settings → Domains & Routes → 3 routes-ஐயும் நீக்கவும் (அல்லது Worker-ஐயே delete பண்ணவும்). Website எந்த விதத்திலும் பாதிக்கப்படாது.

## Security சுருக்கம்
- POST மட்டும். Body 64 KB-க்கு மேல் இருந்தால் refuse. Batch requests இல்லை.
- `Content-Type: application/json` கட்டாயம்.
- வேறு website-லிருந்து (browser Origin) வரும் requests → 403.
- `get_page` / `resources/read` index-ல் உள்ள paths-ஐ மட்டுமே படிக்கும். `../`, admin panels, வேறு domains எல்லாம் refuse.
- எல்லா tool arguments-ம் சரிபார்க்கப்படுகின்றன (நீளம், வகை, தெரியாத fields).
- Errors-ல் internal விவரங்கள் வெளியே காட்டப்படுவதில்லை.
- Responses `noindex`, `no-store`, `nosniff` headers-உடன் வரும்.
