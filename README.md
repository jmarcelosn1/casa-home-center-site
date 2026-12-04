# Casa Home Center — Website

> Single-page website for **Casa Home Center**, a building-materials, renovation and home-décor store with two locations in Maranhão, Brazil (Itapecuru-Mirim and Miranda do Norte).

**Live:** https://a-casa-home-center.netlify.app · 🇧🇷 [Leia em português](README.pt-BR.md)

The site content is in Brazilian Portuguese, since it serves local customers. All contact flows go to the store's WhatsApp with a pre-written message.

## Highlights

- **Search with categories built in** — nine categories with photo subcategories; typing also searches floor tiles and paint colors.
- **Voice search** — uses the browser's Speech Recognition API (pt-BR), live transcript while speaking.
- **Paint color tester** — the full Coral and Iquine palettes (name + code); the chosen color is painted on a wall of an SVG room. Build a palette of up to four colors and send it via WhatsApp.
- **Floor tile simulator** — renders tiles in perspective with procedurally generated textures (per-tile tone variation, beveled grout, window light and reflections by finish). Calculates pieces needed with a 10% margin.
- **Stock admin panel** — `/admin`, protected by a secret password (environment variable), constant-time comparison, rate limiting and IP lockout after 5 failed attempts.
- **Pre-rendered HTML** — text is visible before JavaScript loads; strict Content Security Policy in production.

## Tech stack

React · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui structure · GSAP · Biome · Netlify / Cloudflare Pages Functions + KV

## Getting started

```bash
npm install
cp .env.example .env   # optional: analytics / webhook settings
npm run dev            # http://localhost:5197
```

| Script | What it does |
|---|---|
| `npm run check` | Lint + type-check + pre-rendered build + secret scan |
| `npm run security` | `npm audit` + secret scan |
| `npm run preview` | Serves `dist/` at http://localhost:4197 |
| `npm run cores` | Re-downloads the Coral and Iquine palettes |

## Security

No secrets are committed. Credentials live in environment variables / platform secrets (see `.env.example`), and `tools/check-secrets.mjs` blocks the build if anything that looks like a key reaches the client bundle.

## Author

Built by [João Marcelo](https://github.com/jmarcelosn1).
