# SHUNYA language integration

Ticket branding and its PNG carry English and Hindi side by side. The enquiry board also renders paired labels, while `lore.js` stores paired narrative fields. The live starter receiver and page copy are primarily English. The language module provides shared UI labels and a common preference; the narrative text and railway signage remain owned by their existing components.

## Frontend setup

Keep `<html lang="en">` in the authored page. Add these lines to the `<head>` of each page that supports switching. The absolute paths work at nested missing URLs.

```html
<link rel="stylesheet" href="/assets/language.css">
<script type="module" src="/assets/language.js"></script>
```

Place the switch in the page header or another visible location before the puzzle controls. Native buttons support Tab, Enter and Space. The module shows the switch after it initializes, updates each pressed state, and keeps focus on the activated button.

```html
<div data-shunya-language role="group" aria-label="Language" hidden>
  <button type="button" data-language="en" lang="en" aria-label="English" aria-pressed="true">EN</button>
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

From `public/assets/receiver.js`, use the relative import below. Reuse the entry selected by the lore integration. Call `bindRecoveredCopy(entry)` when that entry is first revealed, call its returned cleanup function on reset or when replacing the entry, and keep the receiver’s existing reveal and focus logic.

```js
import { language } from './language.js';

function bindRecoveredCopy(entry) {
  function render(locale) {
    const title = document.getElementById('fragment-title');
    const message = document.getElementById('fragment-text');
    title.textContent = locale === 'hi' ? entry.titleHi : entry.title;
    message.textContent = locale === 'hi' ? entry.messageHi : entry.message;
    title.lang = locale;
    message.lang = locale;
  }

  render(language.getLanguage());
  return language.subscribe(render);
}
```

For dynamic control labels, use `language.t('reset')`, `language.t('soundOn')`, or `language.t('soundOff')` according to the existing state. Update the text and any corresponding accessible name in place. Keep the live announcement tied to the actual signal-recovered event and use `language.t('transmissionRecovered')` when it fires. A language listener should update copy without calling the tuner, reset handler, ticket generation, or archive reveal again.

The existing ticket and enquiry modules will continue rendering as they do today. Their owners can optionally subscribe to translate interactive labels in place while keeping the currently revealed ticket, working links, and fixed bilingual branding. The ticket PNG and any hardcoded receiver or audio messages require separate changes to localize. The shared module does not alter the current URL, fetch data, reload the document, or write anything to the receiver.

## API and label keys

- `language.getLanguage()` returns `en` or `hi`. English is used unless a valid preference exists in local storage under `shunya.language`. If storage is blocked, the choice lasts for the current page.
- `language.setLanguage(locale)` returns `true` when the language changes. Invalid values, repeats, and synchronous calls made from inside a notification return `false`.
- `language.subscribe(listener)` synchronously notifies on changes and returns an unsubscribe function. Read `getLanguage()` for the initial render. A throwing listener is logged and other listeners still run.
- `language.t(key)` looks up a label in the selected language. `translate(key, locale)` looks it up without changing the preference. Lookup falls back to English, then the string key. Non-string keys yield an empty string.
- `language.apply(root)` translates known `data-i18n` keys within a document or subtree, including the root if marked. Use it for newly inserted content. It preserves authored text on unknown keys and skips elements containing child elements. The browser entry applies translations automatically on startup and on each switch.
- `createLanguageController({ storage })` creates an independent controller. Use `storage: null` for an in-memory instance or pass a storage adapter for testing. Production components share the exported `language` instance.

Core keys are `pageNotFound`, `destinationMissing`, `requestedDestination`, `returnHome`, `stationOffRecords`, `signalCabin`, `recoverFinalTransmission`, `signalStrength`, `transmissionRecovered`, `reset`, `soundOn`, `soundOff`, `lostPassengerTicket`, `destinationEnquiry`, `noMatchingDestination`, `proceedToDestination`, `keepTicket`, and `platformZero`.

## Verification and AI assistance

After integration, use Tab, Enter and Space to switch languages at desktop and mobile widths. Check focus, pressed state, pronunciation with a screen reader, persistence on revisit, and the static Home link with JavaScript disabled. While a signal is locked and a ticket is open, switch twice and check that the frequency, recovered entry, ticket ID, and reveal state are preserved. Browser checks remain pending until the feature is wired into the page.

On 2026-11-29, Codex inspected the existing bilingual components, implemented the language controller and switch styles, drafted the shared English and Hindi UI labels, wrote automated tests and integration instructions, and ran the local Node and routing checks.
