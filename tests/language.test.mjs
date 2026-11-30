import assert from 'node:assert/strict';
import test from 'node:test';
import { createLanguageController, DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, translate } from '../public/assets/language.js';

test('English is the default and a valid preference persists', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  const language = createLanguageController({ storage });
  assert.equal(language.getLanguage(), DEFAULT_LANGUAGE);
  assert.equal(language.t('pageNotFound'), 'Page not found');
  assert.equal(language.setLanguage('hi'), true);
  assert.equal(values.get(LANGUAGE_STORAGE_KEY), 'hi');
  assert.equal(createLanguageController({ storage }).getLanguage(), 'hi');
  assert.equal(language.setLanguage('en'), true);
  assert.equal(values.get(LANGUAGE_STORAGE_KEY), 'en');
});

test('ignores invalid saved and requested language values', () => {
  const language = createLanguageController({ storage: { getItem: () => 'fr' } });
  for (const invalid of [null, undefined, 'HI', 'hi-IN', 'constructor', {}, 1]) {
    assert.equal(language.setLanguage(invalid), false);
    assert.equal(language.getLanguage(), 'en');
  }
  assert.equal(translate('reset', 'fr'), 'Reset');
});

test('all requested labels contain English and Unicode Devanagari', () => {
  const keys = [
    'pageNotFound', 'destinationMissing', 'requestedDestination', 'returnHome', 'stationOffRecords',
    'signalCabin', 'recoverFinalTransmission', 'signalStrength', 'transmissionRecovered', 'reset',
    'soundOn', 'soundOff', 'lostPassengerTicket', 'destinationEnquiry', 'noMatchingDestination',
    'proceedToDestination', 'keepTicket', 'platformZero',
  ];
  for (const key of keys) {
    assert.notEqual(translate(key, 'en'), key);
    assert.match(translate(key, 'hi'), /\p{Script=Devanagari}/u);
  }
  assert.equal(translate('platformZero', 'hi'), 'प्लेटफ़ॉर्म शून्य');
});

test('lookup fallback is deterministic and ignores inherited keys and non-strings', () => {
  for (const key of ['unknownLabel', '__proto__', 'toString']) {
    assert.equal(translate(key, 'en'), key);
    assert.equal(translate(key, 'hi'), key);
  }
  assert.equal(translate({ toString() { throw new Error('unexpected coercion'); } }), '');
});

test('dynamic translation values are inserted literally', () => {
  assert.equal(translate('frequencyValue', 'hi', { frequency: '40.5' }), '40.5 मेगाहर्ट्ज़');
  assert.equal(translate('recoveryAnnouncement', 'en', { title: '$& <img>' }), 'Transmission recovered. $& <img>.');
  assert.equal(translate('recoveryAnnouncement', 'en', Object.create({ title: 'inherited' })),
    'Transmission recovered. {title}.');
});

test('unavailable storage and read or write failures leave switching functional', () => {
  const disabled = {
    getItem() { throw new Error('storage blocked'); },
    setItem() { throw new Error('quota exceeded'); },
  };
  for (const storage of [null, disabled]) {
    const language = createLanguageController({ storage });
    assert.equal(language.getLanguage(), 'en');
    assert.equal(language.setLanguage('hi'), true);
    assert.equal(language.t('returnHome'), 'मुख्य स्टेशन लौटें');
  }
});

test('subscribers see actual changes in order and can unsubscribe', () => {
  const language = createLanguageController({ storage: null });
  const changes = [];
  const unsubscribe = language.subscribe((locale) => changes.push([locale, language.getLanguage()]));
  assert.throws(() => language.subscribe(null), TypeError);
  language.setLanguage('hi');
  language.setLanguage('hi');
  language.setLanguage('invalid');
  language.setLanguage('en');
  unsubscribe();
  language.setLanguage('hi');
  assert.deepEqual(changes, [['hi', 'hi'], ['en', 'en']]);
});

test('a throwing or reentrant subscriber cannot disrupt the current change', (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const language = createLanguageController({ storage: null });
  const seen = [];
  language.subscribe(() => { throw new Error('a component failed'); });
  language.subscribe(() => seen.push(language.setLanguage('en')));
  language.subscribe((locale) => seen.push(locale));
  assert.equal(language.setLanguage('hi'), true);
  assert.equal(log.mock.callCount(), 1);
  assert.deepEqual(seen, [false, 'hi']);
  assert.equal(language.getLanguage(), 'hi');
});

test('declarative translation changes text and lang without replacing nested markup', () => {
  const language = createLanguageController({ storage: null });
  const leaf = (key, text, childElementCount = 0) => ({
    getAttribute: (name) => name === 'data-i18n' ? key : null, textContent: text, childElementCount,
  });
  const home = { ...leaf('returnHome', 'Home'), href: '/' };
  const unknown = leaf('unknown', 'Keep the authored copy');
  const signage = leaf('stationOffRecords', 'SHUNYA / शून्य', 2);
  const root = { querySelectorAll: () => [home, unknown, signage] };
  language.setLanguage('hi');
  language.apply(root);
  assert.equal(home.lang, 'hi');
  assert.equal(home.textContent, 'मुख्य स्टेशन लौटें');
  assert.equal(home.href, '/');
  assert.equal(unknown.textContent, 'Keep the authored copy');
  assert.equal(signage.textContent, 'SHUNYA / शून्य');
  language.setLanguage('en');
  language.apply(root);
  assert.equal(home.lang, 'en');
  assert.equal(home.textContent, 'Return to Main Station');
});

test('declarative accessible names keep existing controls and decorative children intact', () => {
  const language = createLanguageController({ storage: null });
  const attributes = new Map([['data-i18n-aria-label', 'frequencyDecrease']]);
  const button = {
    textContent: '−', childElementCount: 1,
    getAttribute: (key) => attributes.get(key), setAttribute: (key, value) => attributes.set(key, value),
  };
  const root = { querySelectorAll: () => [button] };
  language.setLanguage('hi');
  language.apply(root);
  assert.equal(attributes.get('aria-label'), 'आवृत्ति 0.1 मेगाहर्ट्ज़ घटाएँ');
  assert.equal(button.textContent, '−');
});

test('browser binding tolerates blocked storage and updates document language and pressed state', async (t) => {
  function button(locale) {
    return {
      attributes: new Map(),
      getAttribute: (name) => name === 'data-language' ? locale : null,
      setAttribute(name, value) { this.attributes.set(name, value); },
      addEventListener(event, handler) { if (event === 'click') this.click = handler; },
    };
  }
  const en = button('en');
  const hi = button('hi');
  const group = { hidden: true, querySelectorAll: () => [en, hi], setAttribute() {} };
  const document = {
    documentElement: { lang: 'en' },
    querySelectorAll: (selector) => selector === '[data-shunya-language]' ? [group] : [],
  };
  for (const [key, descriptor] of Object.entries({
    document: { value: document },
    localStorage: { get() { throw new Error('Access denied'); } },
  })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, ...descriptor });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : Reflect.deleteProperty(globalThis, key));
  }

  await import('../public/assets/language.js?browser-binding-test');
  assert.equal(group.hidden, false);
  assert.equal(en.attributes.get('aria-pressed'), 'true');
  hi.click();
  assert.equal(document.documentElement.lang, 'hi');
  assert.equal(hi.attributes.get('aria-pressed'), 'true');
  assert.equal(en.attributes.get('aria-pressed'), 'false');
});
