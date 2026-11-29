# Integrate SHUNYA transmissions

The interaction developer can import the module from JavaScript served as an ES module. From `public/assets/receiver.js`, use the relative import below. From an inline module on the 404 page, use `/assets/lore.js`.

```js
import { selectTransmission, PLATFORM_ZERO } from './lore.js';

const transmission = selectTransmission(window.location.pathname);

function appendBilingual(container, english, hindi) {
  const en = document.createElement('span');
  en.lang = 'en';
  en.textContent = english;

  const hi = document.createElement('span');
  hi.lang = 'hi';
  hi.textContent = hindi;

  container.append(en, document.createElement('br'), hi);
}

function renderTransmission(entry) {
  const title = document.getElementById('fragment-title');
  const message = document.getElementById('fragment-text');
  title.replaceChildren();
  message.replaceChildren();
  appendBilingual(title, entry.title, entry.titleHi);
  appendBilingual(message, entry.message, entry.messageHi);
}

// Run this in the existing reveal handler when the signal locks.
renderTransmission(transmission);

// In a separate, optional archive or clue handler, use:
// renderTransmission(PLATFORM_ZERO);
```

Keep the existing receiver’s lock, reveal, and live-announcement behavior. Where it reads `signal.fragment.title` or `signal.fragment.text`, use the selected entry’s `title` and `message`. The timestamp and optional `clue` / `clueHi` can go into dedicated nodes using `textContent`. Keep the tuner’s existing frequency hint separate from the environmental clue. If showing the missing address next to the transmission, set it with `textContent` and keep the existing length limit. Leave the Home link available before tuning or opening the optional archive entry.

## API

| Export | Contract |
| --- | --- |
| `selectTransmission(pathname)` | Returns one of the 12 regular records. The same exact pathname selects the same record. Use `location.pathname` so query strings and fragments stay out of the input. Non-string values select the same record as `/`. |
| `TRANSMISSIONS` | Read-only array of the 12 regular records in story order. An archive can use this to display the complete sequence. |
| `PLATFORM_ZERO` | Read-only optional record titled **Platform Zero**. Ordinary pathname selection never returns it. The interaction developer decides how to reveal it. |

Each record has `id`, `title`, `titleHi`, `timestamp`, `category`, `message`, and `messageHi`. Optional `clue` and `clueHi` are always supplied together. Categories are `lost-passenger`, `erased-destination`, `abandoned-train`, `broken-signal`, `station-register`, and `final-farewell`.

Selection hashes the exact UTF-16 pathname without decoding or Unicode normalization. Distinct URLs can select the same fragment. The module has no browser state or saved progress. Preserve the 12-entry order if existing path-to-fragment mappings need to stay stable.

Run all automated unit tests with `node --test`. With `npm run dev` running, use `npm run test:routes` for the local routing suite. The lore module can be tested before any receiver changes. Once integrated, check the actual reveal, Hindi rendering, announcement, optional secret, and Home link in a browser.
