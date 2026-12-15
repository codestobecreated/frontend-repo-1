# Markdown for AI agents (Nginx on the Hostinger VPS)

Every build writes a Markdown copy next to each page (`out/about.html` → `out/about.md`, `out/index.html` →
`out/index.md`) with `scripts/build-markdown.mjs`. The rule below makes Nginx hand that copy to clients that ask
for Markdown (`Accept: text/markdown`). Browsers and Google keep getting the HTML pages exactly as before.

## Where to add it

CloudPanel → Sites → reluxelectric.com → **Vhost**. In the `listen 443` server block, paste the block below
**directly under** this existing line:

```nginx
    rewrite ^/(.+)/$ /$1 permanent;
```

Leave everything else as it is, then save. CloudPanel tests the config (`nginx -t`) before reloading.

```nginx
    # ── Markdown for AI agents ───────────────────────────────────────────────────────────────────────────────
    # Clients that send "Accept: text/markdown" get the page's .md copy (written at build time) when one exists;
    # everyone else gets the HTML page as before. Done at server level on purpose: "if" inside a location would
    # break its try_files.
    set $md_path $uri;
    if ($uri = "/") {
        set $md_path "/index";
    }
    set $md_state "";
    if ($http_accept ~* "text/markdown") {
        set $md_state "A";
    }
    if (-f $document_root$md_path.md) {
        set $md_state "${md_state}F";
    }
    if ($md_state = "AF") {
        rewrite ^ $md_path.md last;
    }

    location ~ \.md$ {
        types { }
        default_type "text/markdown; charset=utf-8";
        add_header Vary "Accept" always;
        add_header X-Robots-Tag "noindex" always;
        add_header X-Content-Type-Options "nosniff" always;
        try_files $uri =404;
    }
    # ─────────────────────────────────────────────────────────────────────────────────────────────────────────
```

- `X-Robots-Tag: noindex` keeps Google from indexing the `.md` copies as duplicate pages.
- The rule only applies when the `.md` file exists, so it is safe to add before or after the deploy that
  creates the files.
- Cloudflare does not cache the HTML pages (`cf-cache-status: DYNAMIC`), so every request reaches Nginx and the
  `Accept` header decides. If a Cloudflare "Cache Everything" rule is ever added, exclude these pages from it or
  agents and browsers could be served each other's version.

## Link header on the homepage

So agents can discover these resources from the homepage response itself (RFC 8288), replace the existing
`location = /` block with:

```nginx
    location = / {
        add_header Link '<https://reluxelectric.com/index.md>; rel="alternate"; type="text/markdown", <https://reluxelectric.com/llms.txt>; rel="describedby"; type="text/plain"' always;
        try_files /index.html =404;
    }
```

An `add_header` inside a location drops headers inherited from the server/http level. That is safe here: the
security headers (`x-frame-options`, `x-content-type-options`, `x-xss-protection`) are added by Cloudflare, not
Nginx (they are also present on `/_next/` files, whose location has its own `add_header`).

## Check after saving

Markdown for agents (expect `content-type: text/markdown; charset=utf-8`):

```powershell
curl.exe -sI -A "Mozilla/5.0" -H "Accept: text/markdown" https://reluxelectric.com/
```

```powershell
curl.exe -sI -A "Mozilla/5.0" -H "Accept: text/markdown" https://reluxelectric.com/activity-hub/blogs
```

Homepage Link header (expect a `link:` line naming index.md and llms.txt):

```powershell
curl.exe -sI -A "Mozilla/5.0" https://reluxelectric.com/
```

HTML for browsers, unchanged (expect `content-type: text/html`):

```powershell
curl.exe -sI -A "Mozilla/5.0" -H "Accept: text/html" https://reluxelectric.com/about
```

## Undo

Delete the Markdown block (and the `add_header Link` line) from the Vhost and save. The `.md` files do no harm on
their own.
