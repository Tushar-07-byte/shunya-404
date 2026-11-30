import { dismissListen } from './station-listen.js';

const button = document.querySelector('[data-station-listen]');
const audio = document.querySelector('[data-record-audio]');
const feedback = document.querySelector('[data-audio-feedback]');
const heading = document.querySelector('main h1');
audio.volume = 0.14;

button.hidden = false;
button.addEventListener('click', async (event) => {
  if (!event.isTrusted || !audio.paused) return;
  feedback.textContent = '';
  if (!audio.hasAttribute('src')) audio.src = audio.dataset.src;
  try {
    await audio.play();
    if (!audio.paused) dismissListen(button, heading);
  } catch {
    if (!document.hidden) feedback.textContent = 'Sound did not start. Tap to try again.';
  }
});
function stop() {
  audio.pause();
  button.hidden = false;
}
window.addEventListener('pagehide', stop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
