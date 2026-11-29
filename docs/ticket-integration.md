# Lost Passenger Ticket integration

Add these two lines to the `<head>` of `public/404.html`.

```html
<link rel="stylesheet" href="/assets/ticket.css">
<script type="module" src="/assets/ticket.js"></script>
```

Add one mount inside the 404 page’s main content. In the starter, place it after the final `<p class="note">` in `.incident`, immediately before `<noscript>`.

```html
<div data-shunya-ticket></div>
```

The ticket starts collapsed. The reveal button supports Enter and Space, exposes its expanded state, and keeps focus when toggled. Keep the page’s original home link and `<noscript>` message so visitors can leave the 404 page with JavaScript disabled or if the ticket script fails to load. If Web Crypto is unavailable, the component keeps its Return Home link visible and explains how to open a compatible preview. The absolute asset URLs also work on nested missing paths.

## Behavior and limits

- The component hashes the exact `window.location.pathname` with SHA-256 and uses its first 128 bits for the ticket ID. Query strings and fragments are ignored. Time is fictional and shown in 24-hour IST.
- The destination displays readable Unicode where decoding is possible and escapes control characters visibly. Extremely long destinations remain intact on the page. The PNG adds an ellipsis if it reaches 40 lines or the 8,192 UTF-16 code-unit processing limit. PNG wrapping uses grapheme boundaries when supported and falls back to Unicode code points.
- Ticket generation uses Web Crypto on HTTPS or the loopback preview. PNG export uses native Canvas and browser download handling. The barcode is decorative. All generation happens in the browser.

## Verification

```sh
node --test tests/signals.test.mjs tests/ticket.test.mjs
```

Run the route checks in a second terminal while `npm run dev` is running.

```sh
npm run test:routes
```

## Manual browser checks

After adding the snippet, run `npm run dev` and open `http://127.0.0.1:4173/missing/shunya-junction`. If using the isolated fixture, open `http://127.0.0.1:4174/missing/shunya-junction` and use port `4174` for the URLs below.

1. Tab to **Reveal lost passenger ticket** and use Enter or Space to expand it. Check visible focus, then collapse and expand again. Tab to **Return Home** and **Download ticket as PNG**.
2. Download and open the PNG. Check the `.png` extension, matching `SHN-…` ID, destination, Hindi lettering, and VOID stamp. Reload and confirm the same ID, then open a different missing URL and confirm a different ID.
3. At 360px width, open `http://127.0.0.1:4173/missing/%E0%A4%B0%E0%A5%87%E0%A4%B2/%3Cimg%3E`. Check that `रेल` and `<img>` appear as text. Try a long unbroken segment and check that it wraps without horizontal scrolling. Repeat with reduced motion enabled.
4. Activate **Return Home** and confirm `/` loads. Disable JavaScript, revisit the missing URL, and confirm the original home link still works.

## AI assistance

On 2026-11-29, Codex implemented and reviewed the ticket, hardened pathname handling and PNG export, added automated tests, and prepared integration and manual browser checks. Headless browser access failed in the prior pass. The integration review used HTTP checks and did not verify browser rendering or downloads.
