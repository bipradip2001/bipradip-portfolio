# Bipradip Mandal — Portfolio

Live: https://bipradip-001.netlify.app

Astro static site in `portfolio/`. Every push to `main` on GitHub is built and published by Netlify automatically (settings in `netlify.toml`).

## Edit content
- Text, stats, projects, roles, tools: `portfolio/src/data/site.ts`
- Contact form endpoint: `portfolio/src/config.ts` (Formspree form ID)

## Add photos or videos
1. Put originals in `portfolio/assets-src/<folder>/` (git-ignored; never committed).
2. `cd portfolio && npm run media` — writes web-sized files to `public/media/` and updates `src/data/media.json`.
3. Reference the new key (e.g. `photo/13-new-shot`) in `site.ts`.

## Run locally
```bash
cd portfolio
npm install
npm run dev        # http://localhost:4321
npm test           # unit + browser tests
```

## Publish
```bash
git add -A && git commit -m "Describe the change" && git push
```
Netlify builds and deploys in about a minute.
