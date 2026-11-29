import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { selectTransmission } from '../public/assets/lore.js';
import { makeSignal } from '../public/assets/signals.js';

const html = await readFile(new URL('../public/404.html', import.meta.url), 'utf8');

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
  for (const [key, value] of Object.entries({ document, location, window: { location } })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : Reflect.deleteProperty(globalThis, key));
  }
  const query = `?integration=${encodeURIComponent(pathname)}`;
  await import(`../public/assets/receiver.js${query}`);
  await import(`../public/assets/recovery.js${query}`);
  return { get: (id) => elements.get(id), recovery };
}

function linkTargets(root) {
  return root.tag === 'a' ? [root.href] : (root.children ?? []).flatMap(linkTargets);
}

test('the 404 initializes the receiver and shows one allowlisted recovery interface', async (t) => {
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

test('locking and relocking reveal the same lore and announce once per recovery', async (t) => {
  const path = '/railway/platform/13';
  const { get } = await initialize(t, path);
  const signal = makeSignal(path);
  const expected = selectTransmission(path);
  assert.equal(get('tuner').value, String(signal.initial));
  get('hint').dispatch('click');
  assert.equal(get('clue').hidden, false);
  assert.ok(get('clue').textContent.includes((signal.target / 10).toFixed(1)));
  const lock = () => {
    get('tuner').value = String(signal.target);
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
  assert.equal(get('tuner').value, String(signal.initial));
  lock();
  assert.equal(get('fragment').hidden, false);
  assert.deepEqual(get('fragment-title').textWrites, [expected.title, expected.title]);
  assert.deepEqual(get('fragment-text').textWrites, [expected.message, expected.message]);
  assert.deepEqual(get('announcement').textWrites, [announcement, 'Receiver reset.', announcement]);
});

for (const pathname of ['/about/%ZZ', '/about/<img src=x>', '/about/%3Cimg%3E']) {
  test(`invalid pathname ${pathname} stays text and offers only Home`, async (t) => {
    const { get, recovery } = await initialize(t, pathname);
    assert.equal(get('lost-path').textContent, pathname);
    assert.equal(get('controls').hidden, false);
    assert.deepEqual(linkTargets(recovery), ['/']);
    get('tuner').value = String(makeSignal(pathname).target);
    get('tuner').dispatch('input');
    assert.equal(get('fragment-text').textContent, selectTransmission(pathname).message);
  });
}
