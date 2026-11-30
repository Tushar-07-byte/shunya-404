# SHUNYA release checks

Run the full Node suite and start the local preview from the integration branch.

```sh
npm test
npm run dev
```

In a second terminal, run the HTTP checks. Open the integrated 404 at `http://127.0.0.1:4173/railway/platform/13`.

```sh
npm run test:routes
```

Run the same gate against an approved, accessible Vercel Preview for this commit before merging to production.

```sh
npm run test:routes -- https://YOUR-SHUNYA-PREVIEW.vercel.app
```

The route check requests 12 pages and 12 assets. It checks real HTTP status and content type, the SHUNYA page markers, the static Home link, one mount each for ticket and recovery, the required receiver IDs, the absence of the old suggestion hooks, the initially hidden language switch, and a single closed Platform Zero disclosure. The release integration tests use a DOM stub to exercise receiver, enquiry, language, and folio state. These are separate from browser tests.

## Observed on this integration branch

- All 45 Node tests and all 24 local HTTP checks passed after adding Platform Zero, including coverage of the authored folio and state preservation.
- Local headless Chrome verified one enquiry board on `/abotu` and keyboard navigation to `/about`. At an emulated 360px width with reduced motion, it verified keyboard hint, tuning, lore reveal, reset, and deterministic relock. It also verified a keyboard ticket reveal and focus order, downloaded a valid PNG, and checked that encoded markup stayed literal. Static Home navigation worked before tuning in a fresh tab and with JavaScript disabled.
- Local headless Chrome also verified default English; switching both ways using the keyboard; Hindi at 360px; unchanged frequency, hint, signal lock, lore ID, ticket ID, and enquiry results; persistence after reload; and the fallback when storage access throws. JavaScript-disabled Home navigation and the real nested 404 passed. There were no script exceptions or console API errors in that run.
- Local headless Chrome verified the brass `0` tab beneath the ticket, its accessible name and expanded state, keyboard discovery before tuning, keyboard and mouse collapse, and reopening with emulated touch. The English and Hindi folio stayed open while switching languages and left the hint, frequency, lock, regular lore, ticket, and enquiry state intact. The 360px view fit horizontally with reduced motion enabled. Home worked before and after discovery, the page returned HTTP 404, and no script exceptions or console API errors were observed.
- The visual pass captured 11 states each at 1440, 1280, 768, 390, and 360px before and after the refinements. The final capture run found no duplicate IDs or horizontal overflow. Chrome also verified that Home fits in the first 360×800 viewport, the native tuner responds to emulated touch, and a long URL wraps on the page and the open ticket. The keyboard, Hindi switch, PNG download, and folio checks passed again.
- The Chrome passes used emulated viewports and did not include a physical phone, a screen reader, or a cross-browser visual pass. These changes were tested locally.

## Final QA after the visual checkpoint

The local visual checkpoint is `e5330b5`. The subsequent QA fixes preserve the visual design and address accessible names, tuner scale and contrast, and the continuously pulsing status lamp.

- **45 Node tests and 24 local HTTP checks passed.** The route gate covers the native 30–50 MHz range in 0.1 MHz steps. The signal model still uses tenths internally.
- Headless Chrome and Edge passed the core flow at 1440px and 360px, including genuine 404s, recovery, keyboard tuning and relock, PNG download, and Home with JavaScript disabled. Mobile runs also covered Hindi switching with the regular lore and ticket preserved, plus Platform Zero using keyboard, mouse and emulated touch.
- Chrome verified skip-link and Tab order, visible focus, exit from sequential focus, the native slider’s accessible value of 37 at 37.0 MHz, and reflow at 640px and 320px as layout proxies for 200% and 400% zoom. Hindi text, the open folio, and the open ticket fit without horizontal overflow. Core controls sampled met a 44px minimum height. With reduced motion enabled, no animations were running. The status lamp is now steady at the default preference too.
- Chrome verified safe text and internal allowlisted links for Unicode, invalid escapes, HTML-like and external-looking path strings, nested routes and trailing slashes. A long pathname wrapped at 360px. Query and fragment changes did not affect the visible pathname, recovery result or ticket ID. Blocked storage and absent Web Crypto left the static route home usable.
- axe found no violations in the final tested views of Home, About, Archive, English 404, and Hindi 404 with the ticket and folio open. Some contrast over gradients and symbol-only button checks remain manual. The sampled tuner rail contrast improved from 2.85:1 to 4.72:1. Brass cabin lettering improved from 4.24:1 to 5.41:1. The browser accessibility tree and axe results do not establish WCAG conformance or replace screen-reader testing.

### Local performance measurements

Chrome CDP measured three loads of the genuine `/abotu` 404 at 390×844, with cache disabled, 4× CPU slowdown, 150 ms latency, 1.6 Mb/s download and 0.75 Mb/s upload. These are laboratory values from the local server.

| Measure | Before QA fixes | After QA fixes |
| --- | ---: | ---: |
| Median FCP / LCP | 812 / 812 ms | 804 / 804 ms |
| CLS across all three loads | 0 | 0 |
| Median post-FCP blocking in the captured window | 0 ms | 0 ms |
| Requests observed per load | 12–13 | 12–13 |
| Median transfer, Resource Timing | 106,515 B | 106,294 B |
| JavaScript / CSS decoded payload | 48,186 / 42,566 B | 48,102 / 42,442 B |
| Tuner input handler p95, 45 samples at 4× CPU | 3.2 ms | 2.3 ms |

The blocking observation covers the captured load window, around 3.2–3.5 seconds from navigation. It is not a Lighthouse score. The small paint-time movement is within run-to-run variation. Four local stylesheets and the unchanged waveform did not justify a rewrite. No external requests appeared in Resource Timing. Local Lighthouse 13.6.0 gave the homepage 100 performance and 100 accessibility, with 0.90 s FCP/LCP, 0 CLS, and 0 ms TBT. Lighthouse navigation declined to score the genuine 404 because of its status, so the 404 uses CDP and axe results instead.

### Protected Preview gate

The existing Preview returned HTTP 302 to Vercel Authentication on `/` and a nested missing route. This local QA revision has not been published. Verify the exact approved commit in the Vercel project Deployments list, open its Preview, and sign in with an authorized account. In Chrome DevTools Network, enable **Disable cache**, reload each route from `scripts/check-routes.mjs`, and verify the document statuses, SHUNYA mounts, and asset content types against the local gate. Run the visitor smoke checks below on that Preview. An authenticated browser session does not grant the unauthenticated Node gate access. Keep Preview protection in place.

Physical-phone checks, actual screen-reader output and Firefox or Safari verification remain pending. Firefox was unavailable in the audit environment.

## Manual browser checklist

- [ ] Open `http://127.0.0.1:4173/railway/platform/13` in a fresh tab. Use **Return to Main Station** immediately. Verify that `/` loads even without browser history. Repeat with JavaScript disabled.
- [ ] In DevTools Network, reload `/railway/platform/13` and `/missing/deep/nested/path`. Confirm both document requests are HTTP 404. Verify that `/`, `/about`, and `/archive` are HTTP 200 and the required assets load.
- [ ] Visit `/abotu` and `/archiv`. Confirm each has one enquiry board with the correct internal link. For `/random-station-804`, confirm there is no unrelated suggestion and Home remains available.
- [ ] Use only the keyboard on `/railway/platform/13`. Check the skip link, visible focus and tab order. Open **Inspect telegraph register**, tune to **40.5 MHz**, and verify **The Address Column** appears. Listen for one recovery announcement with a screen reader. Reset and relock to verify the same transmission appears again.
- [ ] While tuning and again after locking, use Tab, Enter and Space to switch between EN and हिंदी. Check the selected button and language pronunciation with a screen reader. Keep the hint and ticket open and verify that the frequency, transmission, ticket ID, and recovery links survive both switches. Reload to check the saved preference.
- [ ] Reveal the ticket using the keyboard. Check the filename and open the downloaded PNG. Verify the ticket ID, missing destination, station branding, and VOID stamp. Reload the URL and confirm the ID stays the same.
- [ ] Find the brass `0` marked **Station register / carbon copy** beneath the ticket. Open and close **Unlisted folio** using the keyboard and touch. Switch languages with the entry open and check that regular lore, the ticket, and the route home remain available.
- [ ] Check at 360px and 390px and on a physical phone. Verify that the Home link is easy to reach, text and controls stay in view, touch tuning works, and reduced motion stops decorative animation.
- [ ] Open `/about/%3Cimg%3E` and a long missing pathname. Verify that the address is visible as text, enquiry offers no misleading link, and the page stays usable without horizontal clipping.
