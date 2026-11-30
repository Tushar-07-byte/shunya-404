# SHUNYA language integration

The integrated 404 uses the shared switch in the station header. It translates the page copy, navigation, receiver controls and instructions, the recovered transmission, and the ticket heading and controls. The enquiry board and station signs retain both languages with their own `lang` attributes. Ticket field captions, the VOID stamp, ticket error messages, and the PNG layout retain their English text and the original bilingual branding. Secondary pages and decorative receiver markings retain their current copy.

## Frontend setup

Keep `<html lang="en">` in the authored page. Add these lines to the `<head>` of each page that supports switching. The absolute paths work at nested missing URLs.

```html
<link rel="stylesheet" href="/assets/language.css">
<script type="module" src="/assets/language.js"></script>
```

Place the switch in the page header or another visible location before the puzzle controls. Native buttons support Tab, Enter and Space. The module shows the switch after it initializes, updates each pressed state, and keeps focus on the activated button.

```html
<div data-shunya-language role="group" aria-label="Language" hidden>
  <button type="button" data-language="en" lang="en" aria-label="EN — English" aria-pressed="true">EN</button>
  <button type="button" data-language="hi" lang="hi" aria-pressed="false">हिंदी</button>
</div>
```

Add `data-i18n` to text-only elements. Keep English fallback copy in the HTML. This example shows how to preserve the static Home link and decorative markup.

```html
<title data-i18n="pageNotFound">Page not found</title>
<!-- In the body -->
<h1 data-i18n="destinationMissing">Your destination no longer exists</h1>
<a href="/" class="primary">
  <span data-i18n="returnHome">Return to Main Station</span>
  <span aria-hidden="true">↗</span>
</a>
<p><span lang="en">SHUNYA RAIL</span> / <span lang="hi">शून्य रेल</span></p>
```

Leave fixed signage outside `data-i18n` and mark each language explicitly. Mark any remaining English-only copy `lang="en"` when its page supports Hindi. With JavaScript disabled, the switch stays hidden, English copy remains readable, and the original link to `/` works.

## Receiver integration

The receiver imports the shared `language` singleton and selects the lore entry once per page. Its subscription updates the hint, signal status, tuning instructions, and accessible frequency text. Once a transmission has been recovered, the same subscription rewrites the existing title and message nodes with the cached entry's localized fields. The signal state and ticket are independent of the language preference.

Language switching leaves the live announcement alone. The next actual lock or reset announces in the active language. Keep subscriptions limited to text and labels so they preserve tuner, clue, ticket, and enquiry state.

## API and label keys

- `language.getLanguage()` returns `en` or `hi`. English is used unless a valid preference exists in local storage under `shunya.language`. If storage is blocked, the choice lasts for the current page.
- `language.setLanguage(locale)` returns `true` when the language changes. Invalid values, repeats, and synchronous calls made from inside a notification return `false`.
- `language.subscribe(listener)` synchronously notifies on changes and returns an unsubscribe function. Read `getLanguage()` for the initial render. A throwing listener is logged and other listeners still run.
- `language.t(key, values)` looks up a label in the selected language. `translate(key, locale, values)` looks it up without changing the preference. The optional `values` fills named placeholders in text strings. Lookup falls back to English, then the string key. Non-string keys yield an empty string.
- `language.apply(root)` translates known `data-i18n` text keys and `data-i18n-aria-label` accessible names within a document or subtree, including the root if marked. Use it for newly inserted content. It preserves authored text on unknown keys and skips text replacement for elements containing child elements. The browser entry applies translations automatically on startup and on each switch.
- `createLanguageController({ storage })` creates an independent controller. Use `storage: null` for an in-memory instance or pass a storage adapter for testing. Production components share the exported `language` instance.

Core keys are `pageNotFound`, `destinationMissing`, `requestedDestination`, `returnHome`, `stationOffRecords`, `signalCabin`, `recoverFinalTransmission`, `signalStrength`, `transmissionRecovered`, `reset`, `soundOn`, `soundOff`, `lostPassengerTicket`, `destinationEnquiry`, `noMatchingDestination`, `proceedToDestination`, `keepTicket`, and `platformZero`.

## Verification and AI assistance

See [the release checklist](../TESTING.md) for observed Chrome results and the steps for screen-reader and physical-device verification.

On 2026-11-29, Codex inspected the existing bilingual components, implemented the language controller and switch styles, drafted the shared English and Hindi UI labels, wrote automated tests and integration instructions, and ran the local Node and routing checks.

For the 404 integration, Codex wired the switch and localized live labels, added tests for state preservation, and verified the visitor flow in local headless Chrome.
