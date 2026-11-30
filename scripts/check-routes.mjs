import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const stylesheets = ['/assets/style.css', '/assets/ticket.css', '/assets/recovery.css', '/assets/language.css'];
const modules = ['/assets/receiver.js', '/assets/ticket.js', '/assets/recovery.js', '/assets/language.js', '/assets/platform-zero.js'];
const crtStylesheet = '/assets/crt-room.css';
const crtModule = '/assets/crt-room.js';
const horrorStylesheet = '/assets/horror-404.css';
const horrorModule = '/assets/horror-404.js';
const introVideo = '/assets/Video%20Project%20(1).mp4';
const ambience = '/assets/bg-sound.mp3';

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
  const listen = tags.filter(({ name, attrs }) => name === 'button' && Object.hasOwn(attrs, 'data-station-listen'));
  assert.equal(listen.length, 1, path + ' one tap-to-listen button');
  assert.ok(Object.hasOwn(listen[0].attrs, 'hidden'), path + ' listen button hidden before JS initializes');
  if (page !== 'not-found') {
    assert.ok(tags.every(({ attrs }) => ![horrorModule, crtModule].includes(attrs.src)
      && ![horrorStylesheet, crtStylesheet].includes(attrs.href)), path + ' isolates 404 assets');
    if (page === 'home') {
      assert.equal(byId('destination-terminal')[0]?.name, 'form', 'homepage destination terminal');
      assert.equal(byId('destination')[0]?.name, 'input', 'user-supplied destination');
      const heroVideo = tags.find(({ name, attrs }) => name === 'video' && Object.hasOwn(attrs, 'data-hero-video'));
      assert.ok(heroVideo && Object.hasOwn(heroVideo.attrs, 'loop') && !Object.hasOwn(heroVideo.attrs, 'controls'),
        'homepage background video loops without native controls');
      assert.doesNotMatch(html, /data-video-(?:controls|play|sound)|Enable Sound|Pause Background/i);
      assert.ok(!tags.some(({ attrs }) => attrs.href === '/railway/platform/13'), 'no preselected missing destination');
    }
    return;
  }
  const once = (id) => {
    const entries = byId(id);
    assert.equal(entries.length, 1, path + ' #' + id);
    return entries[0];
  };
  for (const id of ['intro', 'room', 'room-note-title', 'fin', 'press-key-btn', 'url', 'sys', 'wave', 'tx',
    'log', 'mic', 'dial', 'decoder', 'go', 'd0', 'd1', 'd2', 'reset-puzzle', 'home', 'sound']) once(id);
  assert.equal(byId('replay').length, 0);
  const note = once('room-note');
  assert.equal(note.name, 'dialog');
  assert.ok(!Object.hasOwn(note.attrs, 'open'), path + ' note hidden until the room opens');
  assert.match(html, /STATION <span lang="hi">शून्य<\/span> — ABANDONED LIVE/);
  assert.equal(once('press-key-btn').name, 'button');
  assert.equal(once('press-key-btn').attrs['aria-controls'], 'room');
  assert.equal(once('home').attrs.href, '/');
  for (const id of ['room', 'fin', 'press-key-btn', 'home', 'sound']) {
    assert.ok(Object.hasOwn(once(id).attrs, 'hidden'), path + ' #' + id + ' initially hidden');
  }
  assert.ok(!Object.hasOwn(once('intro').attrs, 'hidden'));
  const home = tags.find(({ name, attrs }) => name === 'a' && attrs.href === '/' && attrs.id !== 'home');
  assert.ok(home?.attrs.class === 'leave-station' && !Object.hasOwn(home.attrs, 'hidden')
    && />Leave Station<\/a>/.test(html), path + ' static Leave Station escape');
  const { type, min, max, step } = once('dial').attrs;
  assert.deepEqual({ type, min, max, step }, { type: 'range', min: '87.5', max: '108', step: '0.1' });
  assert.ok(tags.some(({ name, attrs }) => name === 'label' && attrs.for === 'dial'), path + ' labeled tuner');
  for (const id of ['d0', 'd1', 'd2']) assert.ok(once(id).attrs['aria-label'], path + ' labeled digit');
  const video = once('intro-video').attrs;
  assert.equal(video['data-src'], introVideo);
  for (const key of ['muted', 'loop', 'playsinline']) assert.ok(Object.hasOwn(video, key));
  const audio = once('bg-audio').attrs;
  assert.equal(audio['data-src'], ambience);
  assert.ok(!Object.hasOwn(audio, 'src') && !Object.hasOwn(audio, 'autoplay'));
  assert.ok(tags.some(({ name, attrs }) => name === 'link' && attrs.href === horrorStylesheet));
  const scripts = tags.filter(({ name }) => name === 'script');
  assert.deepEqual(scripts.map(({ attrs }) => attrs.src), [horrorModule], path + ' only the original CRT engine');
  assert.ok(!tags.some(({ attrs }) => Object.hasOwn(attrs, 'data-shunya-ticket')
    || Object.hasOwn(attrs, 'data-shunya-recovery') || attrs.id === 'platform-zero'));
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
  '/unknown', '/anything-random', '/railway/12345', '/missing/platform/zero', '/random-station-804', '/archive/sector-13', '/relay/06/final', '/transmission.html',
]) {
  checkPage(await (await request(path, 404, /^text\/html\b/i)).text(), 'not-found', path);
  console.log(`PASS 404 ${path}`);
}

const assets = [
  ...[...stylesheets, crtStylesheet, horrorStylesheet, '/assets/cinematic-home.css'].map((path) => [path, /^text\/css\b/i]),
  ...[...modules, crtModule, horrorModule, '/assets/signals.js', '/assets/lore.js', '/assets/cinematic-home.js',
    '/assets/destination.js'].map((path) => [path, /^(?:text|application)\/javascript\b/i]),
  ['/assets/favicon.ico', /^image\/(?:x-icon|vnd\.microsoft\.icon)\b/i],
  ...['favicon-16', 'favicon-32', 'favicon-48', 'apple-touch-icon'].map((name) => [`/assets/${name}.png`, /^image\/png\b/i]),
  ...['shunya-logo', 'shunya-banner'].map((name) => [`/assets/${name}.webp`, /^image\/webp\b/i]),
  ['/assets/shunya-social.jpg', /^image\/jpeg\b/i],
  ['/assets/horror-intro.webp', /^image\/webp\b/i],
  ['/assets/station-listen.css', /^text\/css\b/i],
  ...['station-listen', 'record-ambience'].map(name => ['/assets/' + name + '.js', /^(?:text|application)\/javascript\b/i]),
  ['/assets/shunya-ambience.m4a', /^audio\/mp4\b/i],
  [introVideo, /^video\/mp4\b/i],
  [ambience, /^audio\/mpeg\b/i],
];
for (const [path, contentType] of assets) {
  const response = await request(path, 200, contentType);
  assert.ok((await response.arrayBuffer()).byteLength, `${path} body`);
  console.log(`PASS 200 ${path}`);
}

for (const path of [introVideo, ambience, '/assets/shunya-hero.mp4', '/assets/shunya-ambience.m4a']) {
  for (const [range, status, length] of [['bytes=0-99', 206, 100], ['bytes=-128', 206, 128],
    ['bytes=999999999-', 416, 0]]) {
    const response = await fetch(new URL(path, base), {
      headers: { Range: range },
      signal: AbortSignal.timeout(10_000),
    });
    assert.equal(response.status, status, path + ' ' + range);
    assert.equal((await response.arrayBuffer()).byteLength, length, path + ' ' + range + ' body');
    const contentRange = response.headers.get('content-range') ?? '';
    if (range === 'bytes=-128') {
      const [, start, end, total] = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(contentRange) ?? [];
      assert.equal(Number(start), Number(total) - 128, path + ' suffix start');
      assert.equal(Number(end), Number(total) - 1, path + ' suffix end');
    } else if (status === 206) {
      assert.match(contentRange, /^bytes 0-99\/\d+$/);
    } else {
      assert.match(contentRange, /^bytes \*\/\d+$/);
    }
    console.log('PASS ' + status + ' ' + path + ' ' + range);
  }
}
