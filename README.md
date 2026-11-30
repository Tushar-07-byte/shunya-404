![SHUNYA railway crest above a deserted platform, with a crimson signal and the tagline The Station That Never Existed](public/assets/shunya-banner.webp)

# SHUNYA (शून्य) — The Station That Never Existed

[Visit the station](https://shunya-404.vercel.app/)

A fictional Indian railway station for the haX.baby 404 Hackathon (Haunted / The Last Transmission). Missing paths become stable railway signals that visitors can tune to recover a station master’s transmission. A regular link home is always available, even without JavaScript.

## Run locally

Requirements: Node.js 20+ and a browser. No runtime dependencies or API keys.

```bash
npm run dev
```

Open http://127.0.0.1:4173/ and then http://127.0.0.1:4173/archive/sector-13 or http://127.0.0.1:4173/relay/06/final. Do not double-click the HTML files: root-relative assets and HTTP statuses need a server.

In another terminal:

```bash
npm test
npm run test:routes
```

The local server is a development-only approximation of the Vercel routes, not proof of live deployment behavior.

## Deploy to Vercel

1. Create a public GitHub repository named `dead-air` and push the contents of this project (including `vercel.json`).
2. In Vercel, Add New → Project → Import your GitHub repository. Framework Preset: Other. Root Directory: repository root. Output Directory: `public` (already configured). Leave Build and Install commands at their static defaults; no frontend build is required.
3. Deploy. Check that the production deployment is publicly accessible, not protected by authentication.
4. Run `npm run test:routes -- https://YOUR-PROJECT.vercel.app` and inspect the document status in browser DevTools for `/random-station-804` and `/missing/deep/nested/path`.
5. Open a missing URL in a fresh tab and click Return to homepage.

Alternatively, from the repo root, run `npx vercel` and follow the login/setup prompts, then `npx vercel --prod` for production. Do not add a SPA catch-all rewrite. The explicit route fallback uses status 404; real routes and files take precedence. The `handle: filesystem` property is a legacy Vercel primitive used here for the explicit status fallback. Production verification is mandatory; local tests do not prove Vercel applies it correctly.

Official documentation: https://vercel.com/docs/project-configuration/vercel-json#routes

## Features in Phase 1

- Custom error interface with plain error explanation and visible Home link.
- Deterministic pathname-based signal, incident ID and one of eight written fragments. Different paths can share a frequency or fragment; this is not a unique identifier guarantee.
- Native accessible range control, fine-tune buttons, waveform and signal strength display.
- Optional clue, recovered transmission and reset. A recovered fragment stays visible until reset or reload.
- Local-only typo/parent-route suggestions using a small allowlist of actual pages.
- Responsive layout, reduced-motion stylesheet, silent default (no sound feature yet), no third-party assets, no trackers.
- Real home, about and archive pages; no-JavaScript recovery link.

## Source map

```
public/404.html          error experience
public/index.html        real homepage
public/about.html        station story
public/archive.html      real archive
public/assets/style.css  layout and visual system
public/assets/signals.js pure signal and suggestion functions
public/assets/receiver.js browser interaction
public/assets/favicon.svg original vector icon
scripts/server.mjs       local preview server
scripts/check-routes.mjs HTTP integration checks (local or live)
tests/signals.test.mjs   dependency-free unit tests
vercel.json              production routing rules
```

## Team workflow

- Developer 1 `feature/visual-design`: CSS, receiver appearance, responsive craft. Coordinate HTML edits with Developer 2.
- Developer 2 `feature/receiver`: signal logic, story and optional sound. Keep native slider, clue and reset usable.
- Developer 3 `feature/deployment`: repository, deployment, QA, documentation. Deploy immediately, before visual changes.
- Each feature branch opens a PR to `main`; review and test before merge. Pull latest `main` before new work. Avoid committing `.vercel`, credentials or generated dependencies.

## Test status / handoff

Observed locally: 5 Node unit tests and 9 HTTP status/body tests passed. Browser automation attempted, but Chromium navigation was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). The visual layout and interaction are implemented but not browser-verified here. Vercel deployment has not been performed, because no deployment account or repository is connected. See TESTING.md for remaining checks.

## Credits and AI disclosure

See CREDITS.md and AI-DISCLOSURE.md. Update both before final submission. No claim of a deployed or judge-verified result is made.
