# Destination Enquiry · पूछताछ

The starter’s `suggestRoute()` in `signals.js` compares the first decoded segment against `/about` and `/archive`. It offers one untied match within two Levenshtein edits. `receiver.js` renders it through `#suggestion` and `#suggestion-link`. Destination Enquiry reuses the pure `distance()` helper and takes over rendering and route selection when integrated.

## Frontend and receiver changes

Add both assets once in the `<head>` of `public/404.html`. The absolute paths work for nested 404 URLs.

```html
<link rel="stylesheet" href="/assets/recovery.css">
<script type="module" src="/assets/recovery.js"></script>
```

Keep the original static Home anchor. Replace the old `<div id="suggestion" …>` immediately below it with this mount.

```html
<div data-shunya-recovery></div>
```

In the same integration change, the interaction developer should remove `suggestRoute` from the receiver’s import and delete the `const suggestion = suggestRoute(path)` block that updates `#suggestion` and `#suggestion-link`. Remove the DOM hooks and the renderer together. The current receiver expects the old elements when its matcher finds a result. Keep the `distance` export in `signals.js` for the enquiry module. The legacy matcher can remain available to existing callers.

The board mounts independently of tuning and renders ordinary links. The page’s static Home link works while JavaScript is disabled or the module is unavailable. With JavaScript enabled, the board also provides its own bilingual Home link. If the application uses a Content Security Policy, the module and stylesheet use the same origin as the page and require no inline handlers.

## Matching policy

`suggestDestinations(pathname)` returns ordered records with `path`, `label`, and `labelHi`. Its only link targets are `/`, `/about`, and `/archive`, which have explicit entries in both `vercel.json` and the local preview. The board passes `window.location.pathname`, renders text through safe DOM APIs, and never takes a navigation URL from the visitor’s input.

The first path segment can match an explicit English or Hindi alias. For `/about` and `/archive`, it can also match a one-edit typo or adjacent letter swap. A station prefix such as `/station/` lets an exact alias in the second segment identify the section. Under another recognized first segment, an exact second segment can provide a second choice after the primary section. Later segments never become independent candidates. Unrecognized, malformed, or over-512-character paths return no suggestions. The Home link is independent of matching and appears only once inside the board.

| Input | Suggestions in order |
| --- | --- |
| `/abotu` | `/about` |
| `/archiv` | `/archive` |
| `/home` | `/` |
| `/station/archives` | `/archive` |
| `/archive/sector-13` | `/archive` |
| `/archives/about/old` | `/archive`, `/about` |
| `/शून्य/अभिलेख` | `/archive` |
| `/zzqxk` or `/about/%zz` | None. The Home link is still available. |

## Verification

Run `node --test` and, while `npm run dev` is active, `npm run test:routes`. After integration, open `http://127.0.0.1:4173/abotu`, `/station/archives`, `/home`, `/archives/about/old`, and `/zzqxk` on the same origin. Verify one enquiry board, correctly ordered links, and the original static Home link. Use Tab and Enter, visibly check focus and Hindi labels at 360px, and repeat with reduced motion and JavaScript disabled. Check in DevTools that the missing path returned 404 before you clicked a link and that the destination returned 200. Browser interaction and layout require this integration pass.

## AI assistance

On 2026-11-29, Codex reviewed the starter recovery and routing, implemented the enquiry module and scoped stylesheet, added automated tests, wrote the migration guide, and ran the local checks. The team supplied the project concept and functional requirements.
