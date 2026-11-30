const video = document.querySelector('[data-hero-video]');
const controls = document.querySelector('[data-video-controls]');
const play = controls.querySelector('[data-video-play]');
const sound = controls.querySelector('[data-video-sound]');
const status = controls.querySelector('[data-video-status]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');
const connection = navigator.connection;
const prefersStatic = () => motion.matches || reducedData.matches || connection?.saveData;
let wantsPlayback = !prefersStatic();
let failed = false;

function updateControls() {
  const playing = !video.paused && !failed;
  play.textContent = failed ? 'Video unavailable' : playing ? 'Pause' : 'Play';
  play.setAttribute('aria-label', failed ? 'Background video unavailable'
    : `${play.textContent} background video`);
  play.disabled = failed;
  sound.textContent = video.muted ? 'Sound off' : 'Sound on';
  sound.setAttribute('aria-label', `${sound.textContent} — turn background sound ${video.muted ? 'on' : 'off'}`);
  sound.disabled = failed || !video.hasAttribute('src');
}

async function resume() {
  if (document.hidden || !wantsPlayback || failed) return;
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  try {
    await video.play();
  } catch (error) {
    if (error.name === 'AbortError' || document.hidden || failed) return;
    wantsPlayback = false;
    video.removeAttribute('data-frame-visible');
    status.textContent = 'Background video paused. Use Play to start it.';
    updateControls();
  }
}

video.muted = true;
video.addEventListener('playing', () => {
  video.setAttribute('data-frame-visible', '');
  status.textContent = '';
  updateControls();
});
for (const event of ['play', 'pause', 'volumechange']) video.addEventListener(event, updateControls);
video.addEventListener('error', () => {
  failed = true;
  video.removeAttribute('data-frame-visible');
  status.textContent = 'Background video could not load. Showing the station poster.';
  updateControls();
});

play.addEventListener('click', () => {
  wantsPlayback = video.paused;
  if (wantsPlayback) void resume();
  else video.pause();
});
sound.addEventListener('click', () => {
  video.muted = !video.muted;
  updateControls();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause();
  else void resume();
});
function honorPreference() {
  if (!prefersStatic()) return;
  wantsPlayback = false;
  video.pause();
  video.removeAttribute('data-frame-visible');
}
motion.addEventListener('change', honorPreference);
reducedData.addEventListener('change', honorPreference);
connection?.addEventListener?.('change', honorPreference);

updateControls();
controls.hidden = false;
void resume();
