import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const receiverIds = [
  'announcement', 'clue', 'controls', 'feedback', 'fragment', 'fragment-text', 'fragment-title',
  'frequency', 'hint', 'incident-id', 'lost-path', 'meter-fill', 'minus', 'needle', 'plus',
  'reset', 'signal-state', 'strength-text', 'tuner', 'wave-line',
];
const stylesheets = ['/assets/style.css', '/assets/ticket.css', '/assets/recovery.css', '/assets/language.css'];
const modules = ['/assets/receiver.js', '/assets/ticket.js', '/assets/recovery.js', '/assets/language.js', '/assets/platform-zero.js'];

function readTags(html) {
  const source = html.replace(/<!--[\s\S]*?-->/g, '');
  return [...source.matchAll(/<([a-z][\w-]*)\b([^<>]*)>/gi)].map(([, name, attributes]) => ({
    name,
    attrs: Object.fromEntries([...attributes.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
      .map(([, key, doubleQuoted, singleQuoted, unquoted]) => [key, doubleQuoted ?? singleQuoted ?? unquoted ?? ''])),
  }));
}

function checkPage(html, page, path) {
  const tags = readTags(html);
  const byId = (id) => tags.filter(({ attrs }) => attrs.id === id);
  assert.equal(tags.filter(({ name, attrs }) => name === 'main' && attrs.id === 'main'
    && attrs['data-shunya-page'] === page).length, 1, `${path} SHUNYA shell`);
  assert.ok(tags.some(({ name, attrs }) => name === 'a' && attrs.href === '/'), `${path} static Home link`);
  if (page !== 'not-found') return;

  assert.ok(tags.some(({ name, attrs }) => name === 'a' && attrs.href === '/'
    && attrs.class?.split(/\s+/).includes('primary')), `${path} primary Home link`);
  for (const mount of ['data-shunya-ticket', 'data-shunya-recovery']) {
    assert.equal(tags.filter(({ attrs }) => Object.hasOwn(attrs, mount)).length, 1, `${path} ${mount}`);
  }
  const folio = byId('platform-zero');
  assert.equal(folio.length, 1, `${path} Platform Zero disclosure`);
  assert.equal(folio[0].name, 'details', `${path} native Platform Zero disclosure`);
  assert.ok(Object.hasOwn(folio[0].attrs, 'hidden') && !Object.hasOwn(folio[0].attrs, 'open'),
    `${path} Platform Zero stays closed until activated`);
  assert.equal(tags.filter(({ name, attrs }) => name === 'summary'
    && attrs['aria-controls'] === 'platform-zero-entry').length, 1, `${path} Platform Zero clue`);
  for (const id of ['platform-zero-entry', 'platform-zero-title', 'platform-zero-message',
    'platform-zero-clue', 'platform-zero-reference']) assert.equal(byId(id).length, 1, `${path} #${id}`);
  const switches = tags.filter(({ attrs }) => Object.hasOwn(attrs, 'data-shunya-language'));
  assert.equal(switches.length, 1, `${path} language switch`);
  assert.equal(switches[0].attrs.role, 'group', `${path} language switch group`);
  assert.ok(Object.hasOwn(switches[0].attrs, 'hidden'), `${path} hidden switch without JavaScript`);
  for (const language of ['en', 'hi']) {
    const buttons = tags.filter(({ name, attrs }) => name === 'button' && attrs.type === 'button'
      && attrs['data-language'] === language && attrs.lang === language);
    assert.equal(buttons.length, 1, `${path} ${language} language button`);
    assert.equal(buttons[0].attrs['aria-pressed'], String(language === 'en'), `${path} ${language} authored selection`);
  }
  for (const id of ['suggestion', 'suggestion-link']) {
    assert.equal(byId(id).length, 0, `${path} legacy #${id}`);
  }
  for (const id of receiverIds) assert.equal(byId(id).length, 1, `${path} #${id}`);
  assert.equal(byId('tuner')[0].attrs.type, 'range', `${path} native tuner`);
  assert.ok(tags.some(({ name, attrs }) => name === 'section' && attrs.class?.split(/\s+/).includes('receiver')),
    `${path} receiver container`);
  for (const href of stylesheets) {
    assert.equal(tags.filter(({ name, attrs }) => name === 'link' && attrs.rel === 'stylesheet'
      && attrs.href === href).length, 1, `${path} loads ${href}`);
  }
  for (const src of modules) {
    assert.equal(tags.filter(({ name, attrs }) => name === 'script' && attrs.type === 'module'
      && attrs.src === src).length, 1, `${path} loads ${src}`);
  }
}

async function request(path, status, contentType) {
  const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, status, `${path} status`);
  assert.match(response.headers.get('content-type') ?? '', contentType, `${path} content type`);
  return response;
}

for (const [path, page] of [['/', 'home'], ['/about', 'about'], ['/archive', 'archive']]) {
  checkPage(await (await request(path, 200, /^text\/html\b/i)).text(), page, path);
  console.log(`PASS 200 ${path}`);
}

for (const path of [
  '/404', '/404.html', '/abotu', '/archiv', '/missing/deep/nested/path', '/railway/platform/13',
  '/random-station-804', '/archive/sector-13', '/relay/06/final',
]) {
  checkPage(await (await request(path, 404, /^text\/html\b/i)).text(), 'not-found', path);
  console.log(`PASS 404 ${path}`);
}

const assets = [
  ...stylesheets.map((path) => [path, /^text\/css\b/i]),
  ...[...modules, '/assets/signals.js', '/assets/lore.js'].map((path) => [path, /^(?:text|application)\/javascript\b/i]),
  ['/assets/favicon.svg', /^image\/svg\+xml\b/i],
];
for (const [path, contentType] of assets) {
  const response = await request(path, 200, contentType);
  assert.ok((await response.text()).trim(), `${path} body`);
  console.log(`PASS 200 ${path}`);
}
