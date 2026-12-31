# Meltlis · Metlis的小窝

Personal blog deployed at **https://meltlis.github.io/** — pure static HTML/CSS/Canvas/WebGL with zero SSG/Hugo build dependencies.

## Structure

- `index.html` — Homepage (Starry Sky over White Ocean opening, Profile & Experience, Highlights with P3R underwater caustics, Starry All-Posts archive, and in-place zero-reload SPA reader)
- `post.html` — Standalone article reader fallback
- `resume.html` — Standalone Resume page fallback
- `404.html` — Custom starry-wave 404 page & legacy Hugo permalink redirector
- `css/style.css` — Design system & responsive layout
- `js/water-shader.js` — Starry sky dissolving into white ocean & dyeing it blue
- `js/caustics-shader.js` — Stylized underwater surface ripples & diagonal sunbeams
- `js/starry-posts.js` — Starfield & article category filtering
- `js/posts-data.js` — Structured article catalog
- `js/main.js` — Zero-reload SPA tide transitions & KaTeX math hydration
- `posts/` — Raw Markdown article archive

## Local Preview

```bash
python3 -m http.server 8732
```

Open `http://localhost:8732`. Pushing to `main` automatically deploys to GitHub Pages via `.github/workflows/deploy.yml`.
