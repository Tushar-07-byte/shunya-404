import { destinationPath } from './destination.js';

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
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');
const connection = navigator.connection;
const prefersStatic = () => motion.matches || reducedData.matches || connection?.saveData;
let failed = false;
let attempt = 0;
video.volume = 0.14;

function pause() {
  attempt++;
  video.pause();
}

async function play() {
  if (document.hidden || prefersStatic() || failed) return;
  const current = ++attempt;
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  try {
    await video.play();
  } catch (error) {
    if (current !== attempt || error.name === 'AbortError' || failed) return;
    if (error.name === 'NotAllowedError' && !video.muted) {
      video.muted = true;
      await play();
      return;
    }
    video.removeAttribute('data-frame-visible');
  }
}

function enableAudio(event) {
  if (!event.isTrusted || !video.muted || document.hidden || prefersStatic() || failed) return;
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
video.addEventListener('playing', () => video.setAttribute('data-frame-visible', ''));
video.addEventListener('error', () => {
  failed = true;
  video.removeAttribute('data-frame-visible');
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else void play();
});
window.addEventListener('pagehide', () => {
  video.muted = true;
  pause();
});
window.addEventListener('pageshow', (event) => { if (event.persisted) void play(); });

function honorPreference() {
  if (prefersStatic()) {
    video.muted = true;
    pause();
    video.removeAttribute('data-frame-visible');
  } else {
    void play();
  }
}
motion.addEventListener('change', honorPreference);
reducedData.addEventListener('change', honorPreference);
connection?.addEventListener?.('change', honorPreference);

video.muted = Boolean(prefersStatic());
void play();
