import { language } from './language.js';
import { PLATFORM_ZERO } from './lore.js';

const register = typeof document === 'undefined' ? null : document.getElementById('platform-zero');

if (register) {
  const fields = [
    [register.querySelector('#platform-zero-title'), PLATFORM_ZERO.title, PLATFORM_ZERO.titleHi],
    [register.querySelector('#platform-zero-message'), PLATFORM_ZERO.message, PLATFORM_ZERO.messageHi],
    [register.querySelector('#platform-zero-clue'), PLATFORM_ZERO.clue, PLATFORM_ZERO.clueHi],
  ];
  const reference = register.querySelector('#platform-zero-reference');
  reference.textContent = `${PLATFORM_ZERO.id} / ${PLATFORM_ZERO.timestamp}`;

  function render(locale) {
    for (const [element, en, hi] of fields) {
      element.lang = locale;
      element.textContent = locale === 'hi' ? hi : en;
    }
  }

  render(language.getLanguage());
  language.subscribe(render);
  register.hidden = false;
}
