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
  errorPageTitle: { en: '404 — SHUNYA / The Station That Never Existed', hi: '404 — शून्य / पेज नहीं मिला' },
  skipToContent: { en: 'Skip to content', hi: 'मुख्य सामग्री पर जाएँ' },
  stationHomeLabel: { en: 'SHUNYA Railway Station — Return to Main Station', hi: 'शून्य रेलवे स्टेशन — मुख्य स्टेशन लौटें' },
  stationCode: { en: 'Station code: SH-404', hi: 'स्टेशन कोड: SH-404' },
  stoppedClock: { en: 'Time: 04:04 AM [stopped]', hi: 'सुबह 04:04 [घड़ी रुकी है]' },
  incidentName: { en: 'The Platform Zero Incident', hi: 'प्लेटफ़ॉर्म शून्य की घटना' },
  signalLost: { en: 'Signal lost', hi: 'सिग्नल टूट गया' },
  destinationHeadingLead: { en: 'Your destination', hi: 'आपकी मंज़िल' },
  destinationHeadingEnd: { en: 'no longer exists.', hi: 'अब मौजूद नहीं है।' },
  errorIntro: {
    en: 'The address you requested could not be found. You have arrived at SHUNYA, an Indian railway junction that disappeared from official records at 04:04 AM.',
    hi: 'आपका दिया हुआ पता नहीं मिला। आप शून्य पहुँच गए हैं। भारत का यह रेलवे जंक्शन सुबह 04:04 बजे सरकारी रिकॉर्ड से गायब हो गया था।',
  },
  homeReassurance: {
    en: 'You are not trapped here. Station Master Devendra Rao’s signal cabin still transmits, guiding lost travelers back home.',
    hi: 'आप यहाँ फँसे नहीं हैं। स्टेशन मास्टर देवेंद्र राव के केबिन से अब भी सिग्नल आते हैं, जो भटके यात्रियों को घर का रास्ता दिखाते हैं।',
  },
  stationDirectory: { en: 'Station Directory', hi: 'स्टेशन निर्देशिका' },
  mainStation: { en: 'Main Station', hi: 'मुख्य स्टेशन' },
  stationArchive: { en: 'Station Archive', hi: 'स्टेशन का अभिलेख' },
  stationMaster: { en: 'Station Master', hi: 'स्टेशन मास्टर' },
  tunerDial: { en: 'Cabin tuner dial', hi: 'सिग्नल की आवृत्ति' },
  frequencyDecrease: { en: 'Decrease frequency by 0.1 megahertz', hi: 'आवृत्ति 0.1 मेगाहर्ट्ज़ घटाएँ' },
  frequencyIncrease: { en: 'Increase frequency by 0.1 megahertz', hi: 'आवृत्ति 0.1 मेगाहर्ट्ज़ बढ़ाएँ' },
  frequencyValue: { en: '{frequency} megahertz', hi: '{frequency} मेगाहर्ट्ज़' },
  inspectRegister: { en: 'Inspect telegraph register', hi: 'तार का रजिस्टर देखें' },
  tuneHint: {
    en: 'The worn label reads {frequency} MHz. Tune to that frequency.',
    hi: 'घिसे हुए लेबल पर {frequency} मेगाहर्ट्ज़ लिखा है। ट्यूनर को वहीं सेट करें।',
  },
  signalSearching: { en: 'Searching', hi: 'सिग्नल की तलाश' },
  signalLocked: { en: 'Signal locked', hi: 'सिग्नल मिल गया' },
  receiverStart: { en: 'Move the tuner to locate the lost broadcast.', hi: 'खोया हुआ संदेश ढूँढ़ने के लिए ट्यूनर घुमाएँ।' },
  receiverFading: { en: 'Interference fading. Keep tuning.', hi: 'खड़खड़ाहट कम हो रही है। ट्यूनर घुमाते रहें।' },
  receiverNearby: { en: 'Signal nearby. Try fine tuning.', hi: 'सिग्नल पास है। ट्यूनर थोड़ा और घुमाएँ।' },
  receiverLocked: { en: 'Signal locked. Read the recovered fragment below.', hi: 'सिग्नल मिल गया। नीचे संदेश पढ़ें।' },
  receiverRecovered: { en: 'Fragment recovered below. Keep tuning or reset.', hi: 'मिला हुआ संदेश नीचे है। ट्यूनर घुमाते रहें या फिर से शुरू करें।' },
  recoveryAnnouncement: { en: 'Transmission recovered. {title}.', hi: 'संदेश मिल गया। {title}।' },
  receiverReset: { en: 'Receiver reset.', hi: 'रिसीवर फिर से शुरू हो गया।' },
  showTicket: { en: 'Reveal lost passenger ticket', hi: 'लापता यात्री का टिकट देखें' },
  hideTicket: { en: 'Hide lost passenger ticket', hi: 'लापता यात्री का टिकट छिपाएँ' },
  downloadTicket: { en: 'Download ticket as PNG', hi: 'टिकट PNG में डाउनलोड करें' },
  registerCarbonCopy: { en: 'Station register / carbon copy', hi: 'स्टेशन रजिस्टर / कार्बन प्रति' },
  unlistedFolio: { en: 'Unlisted folio', hi: 'बही का बेनाम पन्ना' },
  omittedFromTimetable: { en: 'Omitted from timetable', hi: 'समय-सारिणी में दर्ज नहीं' },
};

const isLanguage = (value) => value === 'en' || value === 'hi';

function lookup(key) {
  return typeof key === 'string' && Object.hasOwn(messages, key) ? messages[key] : undefined;
}

export function translate(key, locale = DEFAULT_LANGUAGE, values) {
  const message = lookup(key);
  if (!message) return typeof key === 'string' ? key : '';
  const text = (isLanguage(locale) ? message[locale] : undefined) ?? message.en;
  return values ? text.replace(/\{([a-z]+)\}/g, (placeholder, name) => (
    Object.hasOwn(values, name) ? String(values[name]) : placeholder
  )) : text;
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
    t: (key, values) => translate(key, locale, values),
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
      const selector = '[data-i18n], [data-i18n-aria-label]';
      const elements = [...root.querySelectorAll(selector)];
      if (root.matches?.(selector)) elements.unshift(root);
      for (const element of elements) {
        const text = lookup(element.getAttribute('data-i18n'));
        if (text && !element.childElementCount) {
          const writtenLanguage = text[locale] === undefined ? DEFAULT_LANGUAGE : locale;
          element.textContent = text[writtenLanguage];
          element.lang = writtenLanguage;
        }
        const label = lookup(element.getAttribute('data-i18n-aria-label'));
        if (label) element.setAttribute('aria-label', label[locale] ?? label.en);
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
