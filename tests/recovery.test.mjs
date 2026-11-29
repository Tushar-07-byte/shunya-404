import assert from 'node:assert/strict';
import test from 'node:test';
import { suggestDestinations } from '../public/assets/recovery.js';

const paths = (input) => suggestDestinations(input).map(({ path }) => path);

test('recognizes one-edit typos and adjacent letter swaps', () => {
  for (const typo of ['/abotu', '/abot', '/abouut', '/abput']) {
    assert.deepEqual(paths(typo), ['/about']);
  }
  for (const typo of ['/archiv', '/archvie']) {
    assert.deepEqual(paths(typo), ['/archive']);
  }
});

test('recognizes aliases and normalizes case and trailing slashes', () => {
  assert.deepEqual(paths('/HOME///'), ['/']);
  assert.deepEqual(paths('/main-station'), ['/']);
  assert.deepEqual(paths('/station-info'), ['/about']);
  assert.deepEqual(paths('/transmissions'), ['/archive']);
});

test('uses recognized sections and ignores arbitrary deep matches', () => {
  assert.deepEqual(paths('/archive/sector-13'), ['/archive']);
  assert.deepEqual(paths('/station/archives'), ['/archive']);
  assert.deepEqual(paths('/shunya/information/old'), ['/about']);
  assert.deepEqual(paths('/random/station/archives'), []);
  assert.deepEqual(paths('/station/random/archives'), []);
});

test('rejects unknown and empty inputs without coercing objects', () => {
  const unexpected = { toString() { throw new Error('unexpected coercion'); } };
  for (const input of ['/zzqxk', '/not-a-destination', '/arch', '/', '', null, undefined, unexpected]) {
    assert.deepEqual(paths(input), []);
  }
});

test('supports known Unicode aliases, including percent-encoded forms', () => {
  assert.deepEqual(paths('/शून्य'), ['/']);
  const encoded = new URL('/शून्य/अभिलेख', 'https://example.test').pathname;
  assert.deepEqual(paths(encoded), ['/archive']);
  assert.deepEqual(paths('/जानकारी'), ['/about']);
  assert.deepEqual(paths('/未知'), []);
  assert.deepEqual(paths('/🚉'), []);
});

test('handles malformed escapes, very long paths and HTML-like text safely', () => {
  for (const input of ['/archive/%zz', '/archive/%FF', '/archive/%E0%A4', '/archive/%',
    `/archive/${'a'.repeat(20_000)}`, '/about/<img>', '/about/%3Cimg%3E', '/about/%00']) {
    assert.deepEqual(paths(input), []);
  }
});

test('ignores query strings and fragments, including oversized or malformed values', () => {
  assert.deepEqual(paths('/abotu?next=/archive%ZZ#home'), ['/about']);
  assert.deepEqual(paths('/archiv#about?home'), ['/archive']);
  assert.deepEqual(paths(`/home?data=${'x'.repeat(20_000)}`), ['/']);
  assert.deepEqual(paths('/?next=/about'), []);
});

test('rejects external and unsafe destinations and emits fixed internal links', () => {
  for (const input of ['https://outside.example/about', '//outside.example/about', 'javascript:alert(1)',
    '/archive/https://outside.example', '/%2f%2foutside.example/about', '/about/%2Farchive',
    '/about/%5Carchive', '/about/%2E%2E/archive', '/about//archive', '/about/%E2%80%AEarchive']) {
    assert.deepEqual(paths(input), []);
  }
  for (const input of ['/home', '/about', '/archive', '/archives/about']) {
    for (const destination of suggestDestinations(input)) {
      assert.ok(['/', '/about', '/archive'].includes(destination.path));
      assert.ok(Object.isFrozen(destination));
    }
  }
});

test('multiple relevant destinations stay ordered and duplicates collapse', () => {
  const expected = ['/archive', '/about'];
  assert.deepEqual(paths('/archives/about/old'), expected);
  assert.deepEqual(paths('/archives/about/old'), expected);
  assert.deepEqual(paths('/about/archives/old'), ['/about', '/archive']);
  assert.deepEqual(paths('/archives/transmissions'), ['/archive']);
});
