# QA / release gate

## Observed checks (local Node preview)
- PASS: 5 unit tests, covering deterministic signal generation, example path variation, 500 target/initial bounds, strength/lock, and safe route suggestions.
- PASS: `/`, `/about`, `/archive`, `/assets/style.css`, `/assets/receiver.js` return HTTP 200 and expected body.
- PASS: `/404.html`, `/random-station-804`, `/missing/deep/nested/path`, `/abotu` return HTTP 404 and the custom body.
- BLOCKED: Chromium automated navigation (ERR_BLOCKED_BY_ADMINISTRATOR). Browser tests remain unverified.
- NOT RUN: live Vercel deployment and HTTP checks.

## Before submitting (Developer 3)
- [ ] Import project, deploy publicly, run `npm run test:routes -- https://YOUR-PROJECT.vercel.app`.
- [ ] DevTools Network: enable Disable cache; visit and reload two invented routes; verify document HTTP 404, not just content. Verify `/` and other real pages are 200.
- [ ] Open a missing path in a fresh tab, click Home without interacting, confirm actual home loads.
- [ ] On desktop, use Tab from page start; verify visible focus, skip link, logical order, no keyboard traps. Use arrow keys to tune; inspect clue; lock signal; read fragment; reset; retune.
- [ ] Visit `/abotu`, verify suggestion opens `/about`; visit `/archive/sector-13`, verify archive suggestion; check nonsense gives no unrelated suggestion.
- [ ] Test 360px and 390px phone widths; no horizontal overflow; home visible before receiver; touch slider/buttons usable. Test on an actual phone as well.
- [ ] Reduced motion enabled: no animated motion; controls still function. Sound silent by default.
- [ ] Screen reader: meaningful heading, link labels, range values, and recovered-fragment announcement.
- [ ] Disable JavaScript: plain error and home remain visible and usable.
- [ ] Slow 3G: no broken CSS or scripts; clear loading behavior; Lighthouse accessibility and performance review.
- [ ] No uncaught JS errors, missing assets or unexpected network errors. A 404 document may appear in DevTools as an expected failed resource.
- [ ] Test URL with encoded characters or unusually long pathname; no script injection or layout overflow; do not include sensitive URL data in screenshots.
- [ ] Public repo, README, credits, updated AI disclosure, live URL and broken URL submitted before 30 Nov 2026 17:17 IST.
