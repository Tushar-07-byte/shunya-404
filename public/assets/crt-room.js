import { hashPath } from './signals.js';
import { selectTransmission } from './lore.js';
import { language } from './language.js';

const el = (id) => document.getElementById(`crt-${id}`);
const path = location.pathname;
const seed = hashPath(path);
const record = selectTransmission(path);
const dial = el('dial');
const code = el('code');
const decode = el('decode');
const message = el('message');
const status = el('status');
const result = el('result');
const log = document.querySelectorAll('.crt-room__log li');
const frequencies = [88, 94.5, 102];
const availableDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const clues = [
  (digit) => `The relief operator signed in at ${digit}. His name is gone from the register.`,
  (digit) => `Channel ${digit} is still calling. The cabin on the other end was bricked up.`,
  (digit) => `The station master left tape ${digit} in the drawer. The latch is still warm.`,
];
const channels = frequencies.map((frequency, index) => {
  const part = seed >>> (index * 10);
  const [digit] = availableDigits.splice(part % availableDigits.length, 1);
  return { frequency: Math.round(frequency * 10) + part % 46, digit };
});
const solution = channels.map(({ digit }) => digit).join('');
const found = new Set();
const greeting = 'This is SHUNYA. I hid three numbers in the static. Recover them in order, from the lowest frequency to the highest.';
let activeChannel = null;
let soundEnabled = false;
let audio;
let tone;

el('path').textContent = path.length > 180 ? `${path.slice(0, 177)}…` : path;
el('hint-text').textContent = channels.map(({ frequency }) => (frequency / 10).toFixed(1)).join(' / ') + ' MHz';

function silence() {
  if (tone) {
    tone.stop();
    tone = null;
  }
  if (soundEnabled) window.speechSynthesis?.cancel();
}

function playCue(frequency, speech) {
  if (!soundEnabled || document.hidden) return;
  silence();
  if (window.AudioContext) {
    try {
      audio ??= new AudioContext();
      void audio.resume().catch(() => {});
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.05, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.18);
      tone = oscillator;
      oscillator.onended = () => { if (tone === oscillator) tone = null; };
    } catch {
      // Tuning and decoding stay usable on devices without working audio.
    }
  }
  if (speech && window.speechSynthesis && window.SpeechSynthesisUtterance) {
    const voice = new SpeechSynthesisUtterance(speech);
    voice.lang = 'en-IN';
    voice.pitch = 0.75;
    voice.rate = 0.85;
    window.speechSynthesis.speak(voice);
  }
}

function drawWave(value, strength, locked) {
  const points = [];
  for (let x = 0; x <= 240; x += 3) {
    const carrier = Math.sin(x / 9 + value / 10);
    const staticLevel = locked ? 0 : Math.sin(x * 2.9 + value) * (12 - strength / 14);
    points.push(`${x},${(24 + carrier * (4 + strength / 8) + staticLevel).toFixed(1)}`);
  }
  el('wave-line').setAttribute('points', points.join(' '));
}

function tune() {
  const value = Math.round(Number(dial.value) * 10);
  const distance = Math.min(...channels.map(({ frequency }) => Math.abs(frequency - value)));
  const strength = Math.max(0, 100 - distance * 4);
  const index = channels.findIndex(({ frequency }) => Math.abs(frequency - value) <= 2);
  el('frequency').textContent = (value / 10).toFixed(1);
  el('strength').value = strength;
  drawWave(value, strength, index >= 0);
  if (index === activeChannel) return;

  activeChannel = index;
  if (index < 0) {
    message.textContent = 'Scanning for a carrier…';
    return;
  }

  const { frequency, digit } = channels[index];
  const clue = clues[index](digit);
  message.textContent = clue;
  playCue(160 + 140 * index, clue);
  if (!found.has(index)) {
    found.add(index);
    log[index].textContent = `${(frequency / 10).toFixed(1)} MHz · Digit ${digit}`;
    status.textContent = `Signal ${index + 1} recovered at ${(frequency / 10).toFixed(1)} MHz. ${found.size} of 3 signals found.`;
    if (found.size === 3) {
      code.disabled = decode.disabled = false;
      el('decoder-help').textContent = 'Enter the three digits in frequency order, lowest first.';
    }
  }
}

function renderResult(locale) {
  const heading = el('final-title');
  const body = el('final-message');
  heading.lang = body.lang = locale;
  heading.textContent = locale === 'hi' ? record.titleHi : record.title;
  body.textContent = locale === 'hi' ? record.messageHi : record.message;
}

function reset() {
  silence();
  activeChannel = null;
  found.clear();
  dial.value = '87.5';
  el('frequency').textContent = '87.5';
  el('strength').value = 0;
  el('wave-line').setAttribute('points', '0,24 240,24');
  dial.disabled = code.disabled = decode.disabled = true;
  code.value = '';
  el('order').hidden = el('hint').hidden = result.hidden = true;
  el('hint').open = false;
  for (const entry of log) entry.textContent = 'Awaiting signal';
  el('mic').classList.remove('crt-room__mic-live');
  el('mic-label').textContent = 'Activate microphone';
  message.textContent = 'Receiver on standby.';
  el('decoder-help').textContent = 'Recover three signals to unlock the decoder.';
  status.textContent = 'Activate the simulated microphone to open the receiver.';
}

el('mic').addEventListener('click', () => {
  if (dial.disabled) {
    dial.disabled = el('hint').hidden = el('order').hidden = false;
    tune();
  }
  activeChannel = null;
  el('mic').classList.add('crt-room__mic-live');
  el('mic-label').textContent = 'Replay operator call';
  message.textContent = greeting;
  status.textContent = 'Receiver ready. Tune for three signals.';
  playCue(135, greeting);
});

el('sound').addEventListener('click', (event) => {
  silence();
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute('aria-pressed', String(soundEnabled));
  status.textContent = soundEnabled ? 'Sound on.' : 'Sound off.';
  playCue(220);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) silence(); });

dial.addEventListener('input', tune);
el('reset').addEventListener('click', reset);
el('decoder').addEventListener('submit', (event) => {
  event.preventDefault();
  if (found.size < 3) return;
  if (code.value !== solution) {
    status.textContent = 'Code rejected. Read the log from the lowest frequency to the highest.';
    playCue(90);
    return;
  }
  renderResult(language.getLanguage());
  result.hidden = false;
  status.textContent = 'Final transmission recovered.';
  playCue(440, 'Final transmission recovered.');
  el('final-title').focus();
});
language.subscribe((locale) => { if (!result.hidden) renderResult(locale); });
el('controls').hidden = false;
