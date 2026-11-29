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

The route check requests 12 pages and nine assets. It checks real HTTP status and content type, the SHUNYA page markers, the static Home link, one mount each for ticket and recovery, the required receiver IDs, and the absence of the old suggestion hooks. The five release integration tests use a DOM stub to exercise the receiver and enquiry entry modules. These are separate from browser tests.

## Observed on this integration branch

- All 41 Node tests and all 21 local HTTP checks passed on 29 November 2026 IST.
- Local headless Chrome verified one enquiry board on `/abotu` and keyboard navigation to `/about`. At an emulated 360px width with reduced motion, it verified keyboard hint, tuning, lore reveal, reset, and deterministic relock. It also verified a keyboard ticket reveal and focus order, downloaded a valid PNG, and checked that encoded markup stayed literal. Static Home navigation worked before tuning in a fresh tab and with JavaScript disabled.
- This candidate awaits a Vercel Preview run. The Chrome pass used an emulated viewport and did not include a physical phone, a screen reader, or a cross-browser visual pass.

## Manual browser checklist

- [ ] Open `http://127.0.0.1:4173/railway/platform/13` in a fresh tab. Use **Return to a known station** immediately. Verify that `/` loads even without browser history. Repeat with JavaScript disabled.
- [ ] In DevTools Network, reload `/railway/platform/13` and `/missing/deep/nested/path`. Confirm both document requests are HTTP 404. Verify that `/`, `/about`, and `/archive` are HTTP 200 and the required assets load.
- [ ] Visit `/abotu` and `/archiv`. Confirm each has one enquiry board with the correct internal link. For `/random-station-804`, confirm there is no unrelated suggestion and Home remains available.
- [ ] Use only the keyboard on `/railway/platform/13`. Check the skip link, visible focus and tab order. Open **Inspect telegraph register**, tune to **40.5 MHz**, and verify **The Address Column** appears. Listen for one recovery announcement with a screen reader. Reset and relock to verify the same transmission appears again.
- [ ] Reveal the ticket using the keyboard. Check the filename and open the downloaded PNG. Verify the ticket ID, missing destination, station branding, and VOID stamp. Reload the URL and confirm the ID stays the same.
- [ ] Check at 360px and 390px and on a physical phone. Verify that the Home link is easy to reach, text and controls stay in view, touch tuning works, and reduced motion stops decorative animation.
- [ ] Open `/about/%3Cimg%3E` and a long missing pathname. Verify that the address is visible as text, enquiry offers no misleading link, and the page stays usable without horizontal clipping.
