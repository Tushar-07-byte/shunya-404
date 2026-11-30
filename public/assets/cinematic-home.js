import { destinationPath } from './destination.js';
import { dismissListen } from './station-listen.js';

const terminal = document.querySelector('#destination-terminal');
const destination = terminal.elements.destination;
const feedback = document.querySelector('#destination-error');
terminal.addEventListener('submit', (event) => {
  event.preventDefault();
  const path = destinationPath(destination.value);
  if (path) {
    location.assign(location.origin + path);
    return;
  }
  feedback.textContent = destination.value.trim()
    ? 'Enter a station name or an internal path such as /archive.'
    : 'Enter a destination to search the register.';
  destination.setAttribute('aria-invalid', 'true');
  destination.focus();
});
destination.addEventListener('input', () => {
  feedback.textContent = '';
  destination.removeAttribute('aria-invalid');
});
terminal.hidden = false;

const video = document.querySelector('[data-hero-video]');
const listen = document.querySelector('[data-station-listen]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');
const connection = navigator.connection;
const savesData = () => reducedData.matches || connection?.saveData;
const prefersStatic = () => motion.matches || savesData();
let audioOnly = false;
let failed = false;
let attempt = 0;
video.volume = 0.14;

function pause() {
  attempt++;
  video.pause();
}

async function play() {
  if (document.hidden || (prefersStatic() && !audioOnly) || failed) return;
  const current = ++attempt;
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  try {
    await video.play();
    if (current === attempt && !video.muted) dismissListen(listen, document.querySelector('#hero-title'));
  } catch (error) {
    if (current !== attempt || error.name === 'AbortError' || failed) return;
    if (error.name === 'NotAllowedError' && !video.muted) {
      video.muted = true;
      listen.hidden = false;
      if (audioOnly) {
        audioOnly = false;
        pause();
        return;
      }
      await play();
      return;
    }
    video.removeAttribute('data-frame-visible');
  }
}

function enableAudio(event) {
  if (!event.isTrusted || listen.contains(event.target) || !video.muted || document.hidden || prefersStatic() || failed) return;
  if (event.type === 'pointerup' && event.pointerType === 'mouse') return;
  if (event.type === 'keydown') {
    const eligible = event.key.length === 1 || event.key === 'Enter';
    if (!eligible || event.repeat || event.altKey || event.ctrlKey || event.metaKey
      || navigator.userActivation?.isActive === false) return;
  }
  video.muted = false;
  void play();
}

document.addEventListener('click', enableAudio, true);
document.addEventListener('pointerup', enableAudio, true);
document.addEventListener('keydown', enableAudio, true);
listen.addEventListener('click', (event) => {
  if (!event.isTrusted || failed || savesData() || !video.muted) return;
  audioOnly = motion.matches;
  video.muted = false;
  void play();
});
video.addEventListener('playing', () => {
  if (!prefersStatic()) video.setAttribute('data-frame-visible', '');
});
video.addEventListener('error', () => {
  failed = true;
  listen.hidden = true;
  video.removeAttribute('data-frame-visible');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else void play();
});
window.addEventListener('pagehide', () => {
  audioOnly = false;
  video.muted = true;
  pause();
});
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  listen.hidden = Boolean(failed || savesData());
  void play();
});

function honorPreference() {
  if (prefersStatic()) {
    audioOnly = false;
    video.muted = true;
    listen.hidden = Boolean(failed || savesData());
    pause();
    video.removeAttribute('data-frame-visible');
  } else {
    audioOnly = false;
    if (video.muted && !failed) listen.hidden = false;
    void play();
  }
}
motion.addEventListener('change', honorPreference);
reducedData.addEventListener('change', honorPreference);
connection?.addEventListener?.('change', honorPreference);

video.muted = Boolean(prefersStatic());
if (motion.matches && !savesData()) listen.hidden = false;
void play();
