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
const controls = document.querySelector('[data-video-controls]');
const play = controls.querySelector('[data-video-play]');
const sound = controls.querySelector('[data-video-sound]');
const status = document.querySelector('[data-video-status]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');
const connection = navigator.connection;
const prefersStatic = () => motion.matches || reducedData.matches || connection?.saveData;
let wantsPlayback = !prefersStatic();
let failed = false;
let attempt = 0;
video.volume = 0.14;

function updateControls() {
  play.textContent = failed ? 'Video unavailable' : wantsPlayback ? 'Pause background' : 'Play background';
  play.disabled = failed;
  sound.textContent = video.muted ? 'Enable sound' : 'Mute sound';
  sound.disabled = failed || !wantsPlayback;
}

function pause() {
  attempt++;
  video.pause();
}

async function resume() {
  if (document.hidden || !wantsPlayback || failed) return;
  const current = ++attempt;
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  try {
    await video.play();
  } catch (error) {
    if (current !== attempt || error.name === 'AbortError' || failed) return;
    if (error.name === 'NotAllowedError' && !video.muted) {
      video.muted = true;
      updateControls();
      await resume();
      return;
    }
    wantsPlayback = false;
    video.removeAttribute('data-frame-visible');
    status.textContent = 'Background video paused. Choose Play background in Atmosphere settings to start it.';
    updateControls();
  }
}

video.addEventListener('playing', () => {
  video.setAttribute('data-frame-visible', '');
  status.textContent = '';
});
video.addEventListener('volumechange', updateControls);
video.addEventListener('error', () => {
  failed = true;
  video.removeAttribute('data-frame-visible');
  status.textContent = 'Background video could not load. Showing the station poster.';
  updateControls();
});

play.addEventListener('click', () => {
  wantsPlayback = !wantsPlayback;
  if (wantsPlayback) void resume();
  else pause();
  updateControls();
});
sound.addEventListener('click', () => {
  video.muted = !video.muted;
  if (!video.muted) void resume();
  updateControls();
});
controls.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !controls.open) return;
  controls.open = false;
  controls.querySelector('summary').focus();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else void resume();
});
window.addEventListener('pagehide', () => {
  video.muted = true;
  pause();
});
window.addEventListener('pageshow', (event) => { if (event.persisted) void resume(); });

function honorPreference() {
  if (!prefersStatic()) return;
  wantsPlayback = false;
  video.muted = true;
  pause();
  video.removeAttribute('data-frame-visible');
  updateControls();
}
motion.addEventListener('change', honorPreference);
reducedData.addEventListener('change', honorPreference);
connection?.addEventListener?.('change', honorPreference);

video.muted = !wantsPlayback;
updateControls();
controls.hidden = false;
void resume();
