# Ralph Haddis — Personal Website

Minimal, editorial personal website for [ralphhaddis.github.io](https://ralphhaddis.github.io), built on **GitHub Pages (Jekyll)** with zero external CDN dependencies and a strict Content Security Policy.

## Repository Layout

- `_layouts/`, `_includes/` — Shared page shell, post layout, Tufte sidenotes, and captioned figures
- `_posts/` — Essays and technical notes (Markdown + self-hosted KaTeX math)
- `_data/popularity.yml` — Post view counts synced daily by `.github/workflows/sync-popularity.yml`
- `assets/css/`, `assets/js/` — Editorial styles, theme toggle, liquid pill navigation, and sidenotes
- `assets/img/icons/` — Standardized square dark favicon set (`favicon-32.png`, `favicon-64.png`, `apple-touch-icon.png`, `favicon.svg`)
- `assets/img/posts/` — Images and SVG diagrams embedded in posts
- `assets/img/portrait.jpg` — Sidebar portrait
- `assets/cv.pdf` — Automatically synced from the private `ralphhaddis/cv` repository

## Writing New Posts

Add a Markdown file at `_posts/YYYY-MM-DD-your-title.md`:

```markdown
---
layout: post
title: "Your Post Title"
date: 2026-12-01
summary: "Optional one-line summary shown on the home and writing pages."
repo: "https://github.com/ralphhaddis/your-repo" # Optional GitHub link
---

Your content here. Standard Markdown footnotes[^1] render as margin sidenotes on desktop.

[^1]: Sidenote text.
```

### Images, Diagrams & Math

- Save post images/diagrams in `assets/img/posts/` and embed via `{% include figure.html src="/assets/img/posts/diagram.svg" alt="..." caption="..." diagram=true %}` (use `diagram=true` for light-background plots/SVGs, `tint=true` for page header tint).
- Add `math: true` in front matter to enable self-hosted KaTeX (`$ ... $` inline, `$$ ... $$` display; escape paired underscores `a\_1 + a\_2` or use `\\( ... \\)`).
