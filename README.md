# Ashique T: portfolio

A single-page portfolio built with plain HTML, CSS and a little JavaScript. No framework, no build step, no dependencies, no analytics, no cookies. It works by opening `index.html`, and it runs on any static host.

- An IDE-style design: a `whoami` terminal block, projects shown as editor tabs, skills as a config file. Industries are colour-coded like syntax highlighting (insurance and reinsurance cyan, education amber, healthcare rose, logistics green).
- Light and dark themes. First load follows the visitor's system setting, and everyone can switch with the toggle (the choice is remembered in the browser).
- Fixed side pane with navigation on desktop, a top bar with a menu on phones.
- System fonts only, nothing to download. Fully usable with JavaScript off. Respects reduced-motion, high-contrast (forced colors) and print.

## Preview it

Double-click `index.html`, or serve the folder:

```
npx serve .          # or:  python -m http.server 8080
```

## Edit the content

Everything is plain text in `index.html`. Each section has an `id`: `top` (hero), `about`, `experience`, `projects`, `skills`, `education`, `contact`.

| To change | Where |
|---|---|
| A job, project, skill or degree | Find it in `index.html` and edit the text. Copy an existing block to add another. Keep the `id` of each project (`p-fnol`, ...) because the Experience bullets link to them. |
| Years of experience | Automatic. `data-years-since="2020-03"` counts from the month you started. The footer year is automatic too. |
| Email, phone, LinkedIn | They appear in several places: the icon links in the side pane, the Contact section (the copy button needs `data-copy`), and the `<script type="application/ld+json">` block in `<head>`. Search for the old value and replace all. |
| Page title and description | `<title>` and the `description` / `og:` meta tags in `<head>`. |
| Colors | CSS variables at the top of `assets/css/styles.css`: light in `:root`, dark in `:root[data-theme="dark"]` (repeated once in the `prefers-color-scheme: dark` block for visitors without JavaScript). The accent is `--accent`. |
| Industry colours | Any element with `data-industry="insurance"` (or `education`, `healthcare`, `logistics`) takes that industry's colour, including its `.tag` and `.tok` children. Reinsurance deliberately reuses `insurance`, since it is part of the same domain. |

## Publish it (no build step)

Upload the folder as it is, without `_work/`. The page itself needs only `index.html` and `assets/`. Never include an original, unprocessed photo in it: phone photos can carry hidden camera and location metadata.

- **GitHub Pages:** push to a repository, then Settings > Pages > Deploy from a branch > `main` / root. All paths are relative, so project sites (`user.github.io/repo/`) work.
- **Netlify / Cloudflare Pages / Vercel:** drag and drop the folder, or connect the repository. No build command; publish directory is the project root.
- **Azure Static Web Apps:** point it at the repository, app location `/`, no API, no build.

Once you know the final address, add to `<head>` (these need an absolute URL, so they are left out for now):

```html
<link rel="canonical" href="https://YOUR-DOMAIN/">
<meta property="og:url" content="https://YOUR-DOMAIN/">
<meta property="og:image" content="https://YOUR-DOMAIN/assets/img/profile-960.jpg">
```

### Optional hardening if your host supports response headers

The page already ships a Content-Security-Policy as a `<meta>` tag. A real header can also set what a meta tag cannot (`frame-ancestors`). For example, a Netlify or Cloudflare Pages `_headers` file:

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
```

## What is in the folder

```
index.html                 the whole page
assets/css/styles.css      all styling (tokens at the top)
assets/js/theme-init.js    sets the theme before first paint (saved choice, else the system setting)
assets/js/main.js          theme toggle, mobile menu, current-section highlight, copy-email, reveal-on-scroll
assets/favicon.svg
```

## Good to know

- **Public contact details.** Your email and phone number are visible on the page, so automated scrapers can read them. Remove the Phone row in the Contact section if you prefer. The postal code is deliberately not published, and the phone number is not in the structured data.
- **Fonts** are the visitor's own system fonts (no files to ship), so the look differs slightly between Windows, macOS and Android.
- **Browsers.** After the move to this design it was re-checked in headless Chrome at desktop and phone widths, in both light and dark themes. Firefox and Safari were not re-checked; give it a quick look on a real iPhone after publishing.
- **Network.** The page makes no requests except to its own files (about 65 KB on first load).
