import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { language } from '../public/assets/language.js';
import { PLATFORM_ZERO, selectTransmission } from '../public/assets/lore.js';
import { makeSignal } from '../public/assets/signals.js';

// Preserve the railway receiver integration contract independently of the live CRT 404.
const html = await readFile(new URL('./fixtures/railway-404.html', import.meta.url), 'utf8');

// Exercise the actual browser entry modules against the page's declared IDs.
// This lightweight fixture checks wiring and state without making browser claims.
class Element {
  constructor(tag, hidden = false) {
    this.tag = tag;
    this.hidden = hidden;
    this.children = [];
    this.attributes = new Map();
    this.handlers = new Map();
    this.style = {};
    this.classList = { toggle() {} };
    this.textWrites = [];
  }

  set textContent(value) { this.textWrites.push(value); }
  get textContent() { return this.textWrites.at(-1); }
  set innerHTML(_) { assert.fail('Content must render as text'); }
  append(...children) { this.children.push(...children); }
  setAttribute(key, value) { this.attributes.set(key, value); }
  addEventListener(event, callback) { this.handlers.set(event, callback); }
  dispatch(event) { this.handlers.get(event)(); }
}

async function initialize(t, pathname) {
  const elements = new Map([...html.matchAll(/(<[^>]*\bid="([^"]+)"[^>]*>)/g)]
    .map(([, tag, id]) => [id, new Element(tag, /\shidden\b/.test(tag))]));
  const recovery = new Element('div');
  const cabin = new Element('section');
  const folio = elements.get('platform-zero');
  folio.open = /\sopen\b/.test(folio.tag);
  folio.querySelector = (selector) => elements.get(selector.slice(1)) ?? null;
  const location = {
    pathname,
    get search() { assert.fail('The feature must use only the pathname'); },
    get hash() { assert.fail('The feature must use only the pathname'); },
  };
  const document = {
    getElementById: (id) => elements.get(id) ?? null,
    querySelector(selector) {
      if (selector === '.receiver' && html.includes('<section class="receiver"')) return cabin;
      if (selector === '[data-shunya-recovery]' && html.includes('data-shunya-recovery')) return recovery;
      return null;
    },
    createElement: (tag) => new Element(tag),
    createTextNode: (textContent) => ({ textContent }),
  };
  const subscribe = language.subscribe;
  t.mock.method(language, 'subscribe', (listener) => {
    const unsubscribe = subscribe(listener);
    t.after(unsubscribe);
    return unsubscribe;
  });
  for (const [key, value] of Object.entries({ document, location, window: { location } })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : Reflect.deleteProperty(globalThis, key));
  }
  const query = `?integration=${encodeURIComponent(t.name)}`;
  await import(`../public/assets/receiver.js${query}`);
  await import(`../public/assets/recovery.js${query}`);
  await import(`../public/assets/platform-zero.js${query}`);
  return { get: (id) => elements.get(id), recovery };
}

function linkTargets(root) {
  return root.tag === 'a' ? [root.href] : (root.children ?? []).flatMap(linkTargets);
}

test('the railway receiver fixture initializes one allowlisted recovery interface', async (t) => {
  assert.equal(html.match(/\bdata-shunya-ticket\b/g)?.length, 1);
  assert.equal(html.match(/\bdata-shunya-recovery\b/g)?.length, 1);
  const { get, recovery } = await initialize(t, '/abotu');
  assert.equal(get('suggestion'), undefined);
  assert.equal(get('suggestion-link'), undefined);
  assert.equal(get('controls').hidden, false);
  assert.equal(get('fragment').hidden, true);
  assert.deepEqual(linkTargets(recovery), ['/about', '/']);
  assert.equal(recovery.children.length, 1);
});

test('switching language preserves tuning, hint state, the selected lore, and the existing enquiry', async (t) => {
  const path = '/abotu';
  const { get, recovery } = await initialize(t, path);
  const signal = makeSignal(path);
  const entry = selectTransmission(path);
  const tuner = get('tuner');
  const message = get('fragment-text');
  const board = recovery.children[0];
  const waveform = get('wave-line').attributes.get('points');
  get('hint').dispatch('click');

  try {
    language.setLanguage('hi');
    assert.equal(tuner.value, (signal.initial / 10).toFixed(1));
    assert.equal(get('wave-line').attributes.get('points'), waveform);
    assert.equal(get('clue').hidden, false);
    assert.match(get('clue').textContent, /मेगाहर्ट्ज़/);
    assert.equal(get('signal-state').textContent, 'सिग्नल की तलाश');
    assert.equal(get('fragment').hidden, true);

    tuner.value = String(signal.target / 10);
    tuner.dispatch('input');
    assert.equal(get('fragment').attributes.get('data-transmission-id'), entry.id);
    assert.equal(message.textContent, entry.messageHi);
    assert.equal(message.lang, 'hi');
    assert.equal(get('signal-state').textContent, 'सिग्नल मिल गया');
    assert.equal(get('announcement').lang, 'hi');
    const announcement = get('announcement').textContent;
    const lockedWaveform = get('wave-line').attributes.get('points');

    language.setLanguage('en');
    assert.equal(tuner.value, (signal.target / 10).toFixed(1));
    assert.equal(get('wave-line').attributes.get('points'), lockedWaveform);
    assert.equal(get('fragment').attributes.get('data-transmission-id'), entry.id);
    assert.equal(get('fragment').hidden, false);
    assert.equal(message.textContent, entry.message);
    assert.equal(message.lang, 'en');
    assert.equal(get('signal-state').textContent, 'Signal locked');
    assert.deepEqual(get('announcement').textWrites, [announcement]);
    assert.equal(recovery.children[0], board);
    assert.deepEqual(linkTargets(board), ['/about', '/']);
  } finally {
    language.setLanguage('en');
  }
});

test('locking and relocking reveal the same lore and announce once per recovery', async (t) => {
  const path = '/railway/platform/13';
  const { get } = await initialize(t, path);
  const signal = makeSignal(path);
  const expected = selectTransmission(path);
  assert.equal(get('tuner').value, (signal.initial / 10).toFixed(1));
  get('plus').dispatch('click');
  assert.equal(get('tuner').value, ((signal.initial + 1) / 10).toFixed(1));
  get('minus').dispatch('click');
  assert.equal(get('tuner').value, (signal.initial / 10).toFixed(1));
  get('hint').dispatch('click');
  assert.equal(get('clue').hidden, false);
  assert.ok(get('clue').textContent.includes((signal.target / 10).toFixed(1)));
  const lock = () => {
    get('tuner').value = String(signal.target / 10);
    get('tuner').dispatch('input');
  };

  lock();
  lock();
  assert.equal(get('fragment').hidden, false);
  assert.equal(get('fragment-title').textContent, expected.title);
  assert.equal(get('fragment-text').textContent, expected.message);
  const announcement = `Transmission recovered. ${expected.title}.`;
  assert.deepEqual(get('announcement').textWrites, [announcement]);

  get('reset').dispatch('click');
  assert.equal(get('fragment').hidden, true);
  assert.equal(get('clue').hidden, true);
  assert.equal(get('tuner').value, (signal.initial / 10).toFixed(1));
  lock();
  assert.equal(get('fragment').hidden, false);
  assert.deepEqual(get('fragment-title').textWrites, [expected.title, expected.title]);
  assert.deepEqual(get('fragment-text').textWrites, [expected.message, expected.message]);
  assert.deepEqual(get('announcement').textWrites, [announcement, 'Receiver reset.', announcement]);
});

test('Platform Zero uses the authored record and changes language without moving receiver state', async (t) => {
  const path = '/railway/platform/13';
  const { get } = await initialize(t, path);
  const folio = get('platform-zero');
  const receiverFragment = get('fragment');
  assert.equal(folio.hidden, false);
  assert.equal(folio.open, false);
  assert.equal(get('platform-zero-reference').textContent, `${PLATFORM_ZERO.id} / ${PLATFORM_ZERO.timestamp}`);
  assert.equal(get('platform-zero-title').textContent, PLATFORM_ZERO.title);
  assert.equal(get('platform-zero-message').textContent, PLATFORM_ZERO.message);
  assert.equal(get('platform-zero-clue').textContent, PLATFORM_ZERO.clue);

  const frequency = (makeSignal(path).target / 10).toFixed(1);
  get('tuner').value = frequency;
  get('tuner').dispatch('input');
  const selected = receiverFragment.attributes.get('data-transmission-id');
  const announcement = get('announcement').textContent;
  folio.open = true;
  try {
    language.setLanguage('hi');
    assert.equal(folio.open, true);
    assert.equal(get('platform-zero-title').textContent, PLATFORM_ZERO.titleHi);
    assert.equal(get('platform-zero-message').lang, 'hi');
    assert.equal(get('platform-zero-message').textContent, PLATFORM_ZERO.messageHi);
    assert.equal(get('platform-zero-clue').textContent, PLATFORM_ZERO.clueHi);
    assert.equal(get('tuner').value, frequency);
    assert.equal(receiverFragment.hidden, false);
    assert.equal(receiverFragment.attributes.get('data-transmission-id'), selected);
    assert.equal(get('announcement').textContent, announcement);

    folio.open = false;
    language.setLanguage('en');
    assert.equal(folio.open, false);
    assert.equal(get('platform-zero-message').textContent, PLATFORM_ZERO.message);
  } finally {
    language.setLanguage('en');
  }
});

for (const pathname of ['/about/%ZZ', '/about/<img src=x>', '/about/%3Cimg%3E']) {
  test(`invalid pathname ${pathname} stays text and offers only Home`, async (t) => {
    const { get, recovery } = await initialize(t, pathname);
    assert.equal(get('lost-path').textContent, pathname);
    assert.equal(get('controls').hidden, false);
    assert.deepEqual(linkTargets(recovery), ['/']);
    get('tuner').value = String(makeSignal(pathname).target / 10);
    get('tuner').dispatch('input');
    assert.equal(get('fragment-text').textContent, selectTransmission(pathname).message);
  });
}
