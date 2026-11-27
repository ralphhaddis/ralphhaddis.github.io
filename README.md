# Ralph Haddis — Personal Website

Minimal, editorial personal website built for **GitHub Pages (Jekyll)** with zero external CDN dependencies and a strict Content Security Policy.

## Before Publishing to GitHub Pages

1. **Update `_config.yml`:** Set `url`, `linkedin`, `github`, `email_user`, and `email_domain` to your real values.
2. **Add your CV PDF:** Place your CV at `assets/cv.pdf`. Before committing to a public repo, strip PDF metadata (local usernames/paths) with `exiftool -all= assets/cv.pdf` or `qpdf --linearize`, and omit sensitive personal details (home address/phone).
3. **Update `cv.md`:** Replace the placeholder Education/Experience entries with your own.
4. **Create the repository:** Push this folder to a public GitHub repo named `<your-username>.github.io` and enable **Settings → Pages → Source: `main`**.

## Writing New Posts

Add a Markdown file to `_posts/YYYY-MM-DD-your-title.md`:

```markdown
---
layout: post
title: "Your Post Title"
date: 2026-12-01
summary: "Optional one-line summary shown on the home page."
repo: "https://github.com/ralphhaddis/your-repo" # Optional: adds a GitHub repo button at the top of the post
---

Your content here. Standard Markdown footnotes[^1] automatically render as margin sidenotes on desktop.

[^1]: Sidenote text.
```

### Adding Images & Diagrams to Posts

Save images or SVG diagrams inside `assets/img/`. You can embed them with standard Markdown:

```markdown
![Description of image](/assets/img/photo.jpg)
```

Or use the built-in captioned figure include (set `diagram=true` to keep light-background plots/SVGs legible in dark mode):

```liquid
{% include figure.html src="/assets/img/pipeline-diagram.svg" alt="Diagram description" caption="Figure 1: Caption text." diagram=true %}
```

### Writing LaTeX Math

To enable self-hosted KaTeX on a post, add `math: true` to its front matter:

```yaml
---
layout: post
title: "Your Math Post"
date: 2026-12-01
math: true
---
```

Use `$ ... $` or `\\( ... \\)` for inline math, and `$$ ... $$` or `\\[ ... \\]` for display equations.

> **Note:** Inside single `$ ... $`, Kramdown parses paired underscores (`a_1 + a_2`) as italics unless escaped (`a\_1 + a\_2`) or wrapped in `\\( ... \\)`.
