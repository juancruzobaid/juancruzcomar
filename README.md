# juancruz.com.ar

Personal blog built with [Astro](https://astro.build/) and deployed on [Cloudflare Pages](https://pages.cloudflare.com/). Live at [juancruz.com.ar](https://juancruz.com.ar).

---

## About

I'm Juan Cruz Obaid — an accountant and financial controller with 20+ years of experience, based in Argentina and working with US-based companies remotely. My focus is on growing service businesses that already have revenue but are losing time — and sometimes money — to manual financial processes, disconnected tools, and systems that don't talk to each other.

What makes me different from a traditional controller: I don't just identify the problem and hand it off to someone else. I redesign the process and build the system to replace it. Using AI and modern tech stacks, I've replaced spreadsheet workflows with automated pipelines, connected payroll and accounting platforms with custom integrations, and built internal tools that give business owners real visibility into their numbers without the back-and-forth.

My background is in accounting and finance. My edge is being able to go from "this process is broken" to "here's the system that fixes it" — without a middleman. I work best with founders and CEOs of service companies in the $1M–$10M range who are serious about building a finance function that scales.

The blog covers finance, productivity, professional development, and business management — written in Spanish, for professionals.

---

## Tech Stack

- **Framework:** Astro v4.x
- **Theme base:** [astro-whono](https://github.com/cxro/astro-whono) by cxro
- **Hosting:** Cloudflare Pages
- **DNS/CDN:** Cloudflare
- **Repository:** GitHub
- **Font:** Inter (Google Fonts)
- **Forms:** Tally.so

---

## What Was Changed from the Original Theme

This repo is based on [astro-whono](https://github.com/cxro/astro-whono), a minimalist two-column Astro theme originally designed for Chinese-language content. The following changes were made to adapt it for this blog:

### Full Spanish localization
The original theme was entirely in Mandarin Chinese. All UI strings were translated to Spanish across components, layouts, scripts, and styles — including navigation, pagination, tooltips, code block toolbar, and the article layout (previous/next labels, publication date).

### Font replacement
Chinese fonts (LXGW WenKai, Noto Serif SC) were replaced with **Inter** (Google Fonts). All `@font-face` declarations for Chinese typefaces were removed from `global.css`, and `font-family` references throughout the CSS were replaced with `inherit` or the Inter stack.

### Sidebar moved to the right
On desktop, the sidebar was repositioned from the left to the right side using CSS Grid (`layout.css`), with explicit `grid-column` assignments inside the desktop media query. The sidebar content (profile photo, name, navigation) is left-aligned.

### Profile photo in sidebar
A square profile photo was added to the sidebar above the site name. The original hero image on the homepage was removed. Implemented using Astro's `<Picture>` component in `Sidebar.astro`.

### Mobile layout
On mobile (max-width: 900px), the sidebar collapses into a horizontal header row with the photo and name side by side, followed by a vertical list of categories aligned to the left. The "CATEGORIES" label is hidden on mobile. Grid column/row assignments are scoped to desktop only.

### Category filter rewrite
The original theme's archive page paginates posts in batches. Clicking a category only filtered the posts visible on the current page — if all posts for a given category fell outside the current page, the result appeared empty.

`entry-search.ts` was rewritten to: detect a `?tag=` URL parameter, load the full post index from `/archive/index.json`, filter all matching posts regardless of pagination, hide the paginated content, and inject a new grouped-by-year results container. Clearing the filter restores the original paginated view.

### About page
GitHub and email icons were removed. Two Tally.so contact links were added ("Hire me" and "Send a message"). Chinese `font-family` overrides in the about page CSS were replaced.

### Removed unused sections
The `bits/` (microblog) and `memo/` (diary) sections from the original theme are not used. A `.gitkeep` was added to `bits/` to prevent Astro's glob-loader warning.

### Removed inherited CI workflow
The original theme included a GitHub Actions workflow (`ci.yml`) that referenced demo files no longer present. It was removed. Deployment is handled entirely by Cloudflare Pages.

### Ghost CMS migration
300 posts were migrated from a Ghost CMS export (JSON) using a custom Python script (`reconvert_whono.py`) that converted HTML content to Markdown, generated Astro-compatible frontmatter, and consolidated 12 original tags into 5 categories.

---

## Content Categories

- Desarrollo personal
- Desarrollo profesional
- Desarrollo emprendedor
- Desarrollo organizacional
- Productividad

---

## Project Structure

```
src/
├── assets/
│   └── profile.png
├── components/
│   ├── Sidebar.astro
│   ├── EssayCard.astro
│   └── Lightbox.astro
├── content/
│   └── essay/          # 300 Markdown posts
├── layouts/
│   ├── BaseLayout.astro
│   └── ArticleLayout.astro
├── pages/
│   ├── index.astro
│   ├── about/
│   └── archive/
├── scripts/
│   ├── entry-search.ts
│   └── sidebar-theme.ts
└── styles/
    ├── global.css
    └── components/
        ├── layout.css
        ├── prose.css
        ├── lists.css
        └── code-block.css
site.config.mjs
astro.config.mjs
```

---

## Local Development

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

---

## Deployment

Deployed via Cloudflare Pages. Every push to `main` triggers an automatic build.

Required environment variables in Cloudflare Pages:

```
SITE_URL=https://juancruz.com.ar
NODE_VERSION=22
```

Build settings:
- **Framework preset:** Astro
- **Build command:** `npm run build`
- **Output directory:** `dist`

---

## License

MIT
