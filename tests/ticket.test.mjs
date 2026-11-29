import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { makeTicket, wrapForExport } from '../public/assets/ticket.js';

test('the same pathname produces the same fictional ticket and valid field values', async () => {
  const path = '/platform/erased';
  const ticket = await makeTicket(path);
  const hex = createHash('sha256').update(path).digest('hex').slice(0, 32).toUpperCase();
  assert.deepEqual(await makeTicket(path), ticket);
  assert.equal(ticket.id, `SHN-${hex.match(/.{8}/g).join('-')}`);
  assert.match(ticket.train, /^SH-[1-9]\d{4}$/);
  assert.match(ticket.platform, /^(0[1-9]|1[0-2])$/);
  assert.match(ticket.departure, /^([01]\d|2[0-3]):[0-5]\d IST$/);
  assert.equal(ticket.destination, path);
  assert.equal(ticket.status, 'DESTINATION NOT FOUND');
});

test('different pathnames produce different IDs, including case and trailing slash changes', async () => {
  const paths = ['/erased', '/missing', '/Erased', '/erased/'];
  const tickets = await Promise.all(paths.map(makeTicket));
  assert.equal(new Set(tickets.map(({ id }) => id)).size, paths.length);
  assert.deepEqual(tickets.map(({ destination }) => destination), paths);
});

test('long destinations remain available and their suffix affects the ID', async () => {
  const prefix = `/erased/${'x'.repeat(16_384)}/`;
  const [first, second] = await Promise.all([makeTicket(`${prefix}a`), makeTicket(`${prefix}b`)]);
  assert.equal(first.destination, `${prefix}a`);
  assert.equal(second.destination, `${prefix}b`);
  assert.notEqual(first.id, second.id);
});

test('encoded Unicode is readable and the original pathname seeds the ID', async () => {
  const display = '/शून्य/कोलकाता/🚉';
  const encoded = new URL(display, 'https://example.test').pathname;
  const [encodedTicket, literalTicket] = await Promise.all([makeTicket(encoded), makeTicket(display)]);
  assert.equal(encodedTicket.destination, display);
  assert.equal(literalTicket.destination, display);
  assert.notEqual(encodedTicket.id, literalTicket.id);
});

test('unsafe-looking destinations stay text and escape controls without losing path delimiters', async () => {
  const markup = await makeTicket('/%3Cimg%20src=x%20onerror=alert(1)%3E');
  const controls = await makeTicket('/%00%0A%E2%80%AEfoo%2Fbar%3F%23');
  const malformed = await makeTicket('/bad%zz/%E0%A4%B0%E0%A5%87%E0%A4%B2/%FF');
  assert.equal(markup.destination, '/<img src=x onerror=alert(1)>');
  assert.equal(controls.destination, '/\\u0000\\u000A\\u202Efoo%2Fbar%3F%23');
  assert.equal(malformed.destination, '/bad%zz/रेल/%FF');
});

const textMetrics = { measureText: (text) => ({ width: Array.from(text).length }) };

test('PNG wrapping preserves graphemes and limits long exports to 40 lines', () => {
  const emoji = '👩‍🚀';
  assert.deepEqual(wrapForExport(textMetrics, `/${emoji}${emoji}`, 4), [`/${emoji}`, emoji]);
  const lines = wrapForExport(textMetrics, 'x'.repeat(200), 3);
  assert.equal(lines.length, 40);
  assert.equal(lines.at(-1), 'xxx…');
  assert.deepEqual(wrapForExport(textMetrics, `/${'\u0301'.repeat(9000)}`, 100), ['…']);
});

test('PNG wrapping works without Intl.Segmenter and keeps surrogate pairs intact', (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');
  Object.defineProperty(Intl, 'Segmenter', { value: undefined });
  t.after(() => Object.defineProperty(Intl, 'Segmenter', descriptor));
  assert.deepEqual(wrapForExport(textMetrics, '/🚉🚉', 2), ['/🚉', '🚉']);
});
