export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_STORAGE_KEY = 'shunya.language';

const messages = {
  pageNotFound: { en: 'Page not found', hi: 'पेज नहीं मिला' },
  destinationMissing: { en: 'Your destination no longer exists', hi: 'आपकी मंज़िल अब मौजूद नहीं है' },
  requestedDestination: { en: 'Requested destination', hi: 'आपकी मंज़िल' },
  returnHome: { en: 'Return to Main Station', hi: 'मुख्य स्टेशन लौटें' },
  stationOffRecords: { en: 'Station off the records', hi: 'रिकॉर्ड से गायब स्टेशन' },
  signalCabin: { en: 'Signal cabin', hi: 'सिग्नल केबिन' },
  recoverFinalTransmission: { en: 'Recover final transmission', hi: 'आख़िरी संदेश ढूँढ़ें' },
  signalStrength: { en: 'Signal strength', hi: 'सिग्नल की ताक़त' },
  transmissionRecovered: { en: 'Transmission recovered', hi: 'संदेश मिल गया' },
  reset: { en: 'Reset', hi: 'फिर से शुरू करें' },
  soundOn: { en: 'Sound on', hi: 'आवाज़ चालू' },
  soundOff: { en: 'Sound off', hi: 'आवाज़ बंद' },
  lostPassengerTicket: { en: 'Lost Passenger Ticket', hi: 'लापता यात्री का टिकट' },
  destinationEnquiry: { en: 'Destination Enquiry', hi: 'पूछताछ' },
  noMatchingDestination: { en: 'No matching destination', hi: 'मिलती-जुलती मंज़िल नहीं मिली' },
  proceedToDestination: { en: 'Proceed to destination', hi: 'मंज़िल पर जाएँ' },
  keepTicket: { en: 'Keep this ticket', hi: 'यह टिकट सँभालकर रखें' },
  platformZero: { en: 'Platform Zero', hi: 'प्लेटफ़ॉर्म शून्य' },
  languageSelector: { en: 'Language', hi: 'भाषा' },
};

const isLanguage = (value) => value === 'en' || value === 'hi';

function lookup(key) {
  return typeof key === 'string' && Object.hasOwn(messages, key) ? messages[key] : undefined;
}

export function translate(key, locale = DEFAULT_LANGUAGE) {
  const text = lookup(key);
  return (isLanguage(locale) ? text?.[locale] : undefined) ?? text?.en
    ?? (typeof key === 'string' ? key : '');
}

export function createLanguageController({ storage } = {}) {
  let locale = DEFAULT_LANGUAGE;
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    const saved = storage?.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) locale = saved;
  } catch {
    // Storage access itself can throw. The controller still works for this page.
  }

  const listeners = new Set();
  let notifying = false;
  return {
    getLanguage: () => locale,
    t: (key) => translate(key, locale),
    setLanguage(next) {
      if (!isLanguage(next) || next === locale || notifying) return false;
      locale = next;
      notifying = true;
      try {
        try {
          storage?.setItem(LANGUAGE_STORAGE_KEY, locale);
        } catch {
          // Retain the selected language in memory.
        }
        for (const listener of [...listeners]) {
          if (!listeners.has(listener)) continue;
          try {
            listener(locale);
          } catch (error) {
            console.error('SHUNYA language listener failed', error);
          }
        }
      } finally {
        notifying = false;
      }
      return true;
    },
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('Expected a language listener function');
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    apply(root) {
      const selector = '[data-i18n]';
      const elements = [...root.querySelectorAll(selector)];
      if (root.matches?.(selector)) elements.unshift(root);
      for (const element of elements) {
        const text = lookup(element.getAttribute('data-i18n'));
        if (!text || element.childElementCount) continue;
        const writtenLanguage = text[locale] === undefined ? DEFAULT_LANGUAGE : locale;
        element.textContent = text[writtenLanguage];
        element.lang = writtenLanguage;
      }
    },
  };
}

export const language = createLanguageController(typeof document === 'undefined' ? { storage: null } : {});

if (typeof document !== 'undefined') {
  const switches = [...document.querySelectorAll('[data-shunya-language]')].map((group) => ({
    group,
    buttons: [...group.querySelectorAll('button[data-language]')],
  }));

  function updatePage(locale) {
    document.documentElement.lang = locale;
    language.apply(document);
    for (const { group, buttons } of switches) {
      group.setAttribute('aria-label', language.t('languageSelector'));
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-language') === locale));
      }
    }
  }

  updatePage(language.getLanguage());
  language.subscribe(updatePage);
  for (const { group, buttons } of switches) {
    for (const button of buttons) {
      button.addEventListener('click', () => language.setLanguage(button.getAttribute('data-language')));
    }
    group.hidden = false;
  }
}
