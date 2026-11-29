import assert from 'node:assert/strict';
import test from 'node:test';
import { PLATFORM_ZERO, TRANSMISSIONS, selectTransmission } from '../public/assets/lore.js';

test('selection is deterministic and always returns a standard fragment', () => {
  const paths = ['/lost/leela', '/lost/palash-bend', '/missing/deep/nested/path'];
  const ids = paths.map((path) => selectTransmission(path).id);
  assert.ok(new Set(ids).size > 1);
  for (const [index, path] of paths.entries()) {
    const result = selectTransmission(path);
    assert.equal(result.id, ids[index]);
    assert.ok(TRANSMISSIONS.includes(result));
  }
});

test('the register has 12 unique, stable IDs and an explicit secret', () => {
  const standardIds = Array.from({ length: 12 }, (_, index) => (
    `SH404-${String(index + 1).padStart(2, '0')}`
  ));
  assert.deepEqual(TRANSMISSIONS.map(({ id }) => id), standardIds);
  assert.equal(PLATFORM_ZERO.id, 'SH404-ZERO');
  assert.equal(PLATFORM_ZERO.title, 'Platform Zero');
  assert.equal(PLATFORM_ZERO.timestamp, '04:04 AM');
  assert.ok(!TRANSMISSIONS.includes(PLATFORM_ZERO));
  assert.notEqual(selectTransmission('/platform-zero'), PLATFORM_ZERO);
});

test('all six categories have two standard transmissions and every entry is bilingual', () => {
  const categories = [
    'lost-passenger', 'erased-destination', 'abandoned-train',
    'broken-signal', 'station-register', 'final-farewell',
  ];
  for (const category of categories) {
    assert.equal(TRANSMISSIONS.filter((entry) => entry.category === category).length, 2);
  }
  for (const entry of [...TRANSMISSIONS, PLATFORM_ZERO]) {
    assert.match(entry.timestamp, /^(03:[0-5]\d|04:0[0-4]) AM$/);
    assert.match(entry.title, /[A-Za-z]/);
    assert.match(entry.message, /[A-Za-z]/);
    assert.match(entry.titleHi, /\p{Script=Devanagari}/u);
    assert.match(entry.messageHi, /\p{Script=Devanagari}/u);
    if (entry.clue !== undefined || entry.clueHi !== undefined) {
      assert.match(entry.clue, /[A-Za-z]/);
      assert.match(entry.clueHi, /\p{Script=Devanagari}/u);
    }
    assert.ok(Object.isFrozen(entry));
  }
});

test('Unicode and percent-encoded pathnames are valid deterministic inputs', () => {
  const unicode = '/शून्य/लीला/🚉';
  const encoded = new URL(unicode, 'https://example.test').pathname;
  for (const pathname of [unicode, encoded, '/e\u0301', '/é']) {
    assert.ok(TRANSMISSIONS.includes(selectTransmission(pathname)));
    assert.equal(selectTransmission(pathname), selectTransmission(pathname));
  }
});

test('long paths remain deterministic and the suffix contributes to selection', () => {
  const prefix = `/missing/${'x'.repeat(250_000)}/`;
  const first = selectTransmission(prefix + 'a');
  assert.equal(first, selectTransmission(prefix + 'a'));
  assert.ok(new Set(['a', 'b', 'c', 'd'].map((suffix) => selectTransmission(prefix + suffix))).size > 1);
});

test('unusual path values are never rendered, decoded, or coerced by the selector', () => {
  const malformed = ['/bad%ZZ', '/<script>alert(1)</script>', '/\u0000\u202E\uD800', ''];
  for (const path of malformed) {
    assert.ok(TRANSMISSIONS.includes(selectTransmission(path)));
  }
  const hostileObject = { [Symbol.toPrimitive]() { throw new Error('must not coerce'); } };
  for (const value of [undefined, null, 404, Symbol('missing'), hostileObject]) {
    assert.equal(selectTransmission(value), selectTransmission('/'));
  }
});
