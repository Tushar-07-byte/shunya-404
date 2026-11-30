// CRT puzzle, story and effects adapted from Luckey Kumar's 5b03f9d.
import { dismissListen } from './station-listen.js';

const $ = (id) => document.getElementById(id);
const words = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
const random = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const clueText = [
  (word) => '…the operator left at ' + word + ' in the morning. Nobody saw him go.',
  (word) => '…channel ' + word + ' never stopped broadcasting. It is still talking.',
  (word) => '…the last tape was labelled ' + word + '. He kept it.',
];
const boot = 'signal detected… 3 channels… someone is on the line';
const station = 'STATION शून्य';
const greeting = 'Is anyone there? This is ' + station + '. I hid three messages in the static. Find them in order as the signal rises. Then say it back to me.';
const ending = 'Transmission restored.\n\n' + station + ' went dark the night the operator called a number nobody owned.\nThat number was yours.\nYou were the last voice he was waiting for.\n\nThank you for answering.';
const dial = $('dial');
const digits = [$('d0'), $('d1'), $('d2')];
const video = $('intro-video');
const ambience = $('bg-audio');
const listen = document.querySelector('[data-station-listen]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const found = new Set();
const canvas = $('wave').getContext('2d');
let clues, solution;
let stage = 'intro';
let micDone = false;
let locked = -1;
let sound = false;
let audio, noiseGain, oscillator, toneGain, master;
let typing, micTimer, finalDelay, flashTimer, frame, shadowTimer;
let phase = 0;

$('url').textContent = location.pathname;
ambience.volume = 0.6;

function newSession() {
  const frequencies = [random(880, 925), random(945, 1000), random(1020, 1075)];
  const code = new Set();
  while (code.size < 3) code.add(random(1, 9));
  solution = [...code].join('');
  clues = [...code].map((digit, i) => ({
    frequency: frequencies[i],
    word: words[digit],
    message: clueText[i](words[digit]),
  }));
}

function renderLog() {
  const entries = clues.map(({ word }, i) => {
    const entry = document.createElement('div');
    entry.className = found.has(i) ? 'clue' : 'clue lock';
    entry.textContent = found.has(i) ? '“…' + word + '…”' : '▒▒▒▒▒▒▒▒▒▒▒▒';
    if (!found.has(i)) entry.setAttribute('aria-label', 'Clue ' + (i + 1) + ' locked');
    return entry;
  });
  if (micDone) {
    const order = document.createElement('div');
    order.className = 'clue';
    order.textContent = 'ORDER: AS THE SIGNAL RISES.';
    entries.push(order);
  }
  $('log').replaceChildren(...entries);
}

function initAudio() {
  if (audio) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try {
    const context = new Context();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    noiseGain = context.createGain();
    noiseGain.gain.value = .05;
    noise.connect(noiseGain).connect(master);
    noise.start();
    oscillator = context.createOscillator();
    toneGain = context.createGain();
    toneGain.gain.value = 0;
    oscillator.connect(toneGain).connect(master);
    oscillator.start();
    audio = context;
  } catch {
    // The tuner and clues work independently of audio.
  }
}

function syncAudio() {
  const audible = sound && !document.hidden;
  let playback;
  if (audible && stage === 'intro') {
    if (!ambience.hasAttribute('src')) ambience.src = ambience.dataset.src;
    playback = ambience.play().then(() => true, () => false);
  } else {
    ambience.pause();
  }
  if (audible && stage === 'room') initAudio();
  if (audio) {
    master.gain.value = audible && stage !== 'intro' ? 1 : 0;
    noiseGain.gain.value = stage === 'room' ? .05 : 0;
    toneGain.gain.value = stage === 'room' && locked >= 0 ? .05 : 0;
    if (master.gain.value) playback = audio.resume().then(() => audio.state === 'running', () => false);
  }
  if (!audible) window.speechSynthesis?.cancel();
  return playback;
}

function blip(frequency, duration = .15, volume = .08) {
  if (!sound || document.hidden || !audio) return;
  const note = audio.createOscillator();
  const gain = audio.createGain();
  note.frequency.value = frequency;
  note.type = 'square';
  gain.gain.value = volume;
  note.connect(gain).connect(master);
  note.start();
  note.stop(audio.currentTime + duration);
}

function speak(message, pitch = .1, rate = .6) {
  if (!sound || document.hidden || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    speechSynthesis.cancel();
    // Keep English dialogue intelligible on voices that cannot switch scripts mid-sentence.
    const voice = new SpeechSynthesisUtterance(message.replace(station, 'Station Shoonya'));
    voice.lang = 'en-IN';
    voice.pitch = pitch;
    voice.rate = rate;
    speechSynthesis.speak(voice);
  } catch {
    // All speech is also shown as text.
  }
}

function glitch() {
  if (reduced.matches || document.hidden) return;
  document.querySelectorAll('.scr').forEach((screen) => {
    screen.classList.remove('glitch');
    void screen.offsetWidth;
    screen.classList.add('glitch');
  });
  $('flick').style.opacity = '.28';
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { $('flick').style.opacity = '0'; }, 90);
}

function type(target, message, speed, done = () => {}) {
  clearInterval(typing);
  if (reduced.matches) {
    target.textContent = message;
    done();
    return;
  }
  let index = 0;
  target.textContent = '';
  typing = setInterval(() => {
    target.textContent = message.slice(0, ++index);
    if (index === message.length) {
      clearInterval(typing);
      done();
    }
  }, speed);
}

function drawWave() {
  if (!canvas) return;
  canvas.clearRect(0, 0, 320, 90);
  canvas.strokeStyle = '#7fe8dc';
  canvas.lineWidth = 1.5;
  canvas.beginPath();
  const isLocked = locked >= 0;
  const amplitude = isLocked ? 28 : 8;
  for (let x = 0; x < 320; x += 2) {
    const noise = reduced.matches ? .5 : Math.random();
    const y = 45 + Math.sin(x * .05 + phase) * amplitude * (isLocked ? 1 : noise)
      + (isLocked ? 0 : (noise - .5) * 14);
    if (x) canvas.lineTo(x, y);
    else canvas.moveTo(x, y);
  }
  canvas.stroke();
  phase += .25;
}

function animateWave() {
  cancelAnimationFrame(frame);
  if (stage !== 'room' || document.hidden) return;
  drawWave();
  if (!reduced.matches) frame = requestAnimationFrame(animateWave);
}

function syncVideo() {
  if (stage !== 'intro' || document.hidden || reduced.matches) {
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    return;
  }
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  void video.play().catch(() => {});
}

function tune() {
  const value = Math.round(Number(dial.value) * 10);
  const distance = Math.min(...clues.map(({ frequency }) => Math.abs(frequency - value)));
  const next = clues.findIndex(({ frequency }) => Math.abs(frequency - value) <= 2);
  const changed = next !== locked;
  locked = next;
  $('freq').textContent = (value / 10).toFixed(1);
  dial.setAttribute('aria-valuetext', $('freq').textContent + ' MHz');
  if (audio) {
    noiseGain.gain.value = Math.min(.18, .02 + distance / 10 * .06);
    toneGain.gain.value = locked < 0 ? 0 : .05;
    if (locked >= 0) oscillator.frequency.value = 200 + locked * 160 + Math.random() * 10;
  }
  if (reduced.matches) drawWave();
  if (!changed) return;
  if (locked < 0) {
    $('sys').textContent = 'SYS: SCANNING';
    return;
  }
  const { frequency, word, message } = clues[locked];
  glitch();
  type($('tx'), '> ' + message, 35);
  speak(message.replace(/…/g, ''), .05, .55);
  $('sys').textContent = 'SYS: LOCKED ' + (frequency / 10).toFixed(1) + ' MHz';
  if (found.has(locked)) return;
  found.add(locked);
  renderLog();
  $('dh').textContent = 'Three clues required. ' + found.size + ' / 3 recovered.';
  $('step').textContent = 'Clue ' + (locked + 1) + ': ' + word + '.'
    + (found.size === 3 ? ' All fragments recovered. Enter the digits in frequency order.' : '');
  if (found.size === 3) {
    [...digits, $('go')].forEach((control) => { control.disabled = false; });
  }
}

function resetRoom(focus) {
  clearInterval(typing);
  clearTimeout(micTimer);
  clearTimeout(finalDelay);
  window.speechSynthesis?.cancel();
  newSession();
  stage = 'room';
  micDone = false;
  locked = -1;
  found.clear();
  $('fin').hidden = $('home').hidden = true;
  $('ft').textContent = $('ft-accessible').textContent = '';
  $('room').hidden = false;
  $('mic').classList.remove('live');
  $('mic').setAttribute('aria-pressed', 'false');
  dial.value = '88';
  dial.setAttribute('aria-valuetext', '88.0 MHz');
  $('freq').textContent = '88.0';
  [dial, ...digits, $('go')].forEach((control) => { control.disabled = true; });
  $('decoder').reset();
  $('dh').textContent = 'Three clues required. 0 / 3 recovered.';
  $('th').textContent = 'Dial locked. The microphone must wake first.';
  $('step').textContent = 'Power is on. Something is listening. Activate the microphone.';
  $('sys').textContent = 'SYS: CARRIER DETECTED';
  type($('tx'), '> ' + boot, 35);
  renderLog();
  syncAudio();
  animateWave();
  if (focus) $('mic').focus();
}

function showOperatorNote() {
  const note = $('room-note');
  const key = 'shunya-operator-note-seen';
  try {
    if (sessionStorage.getItem(key)) {
      note.remove();
      return;
    }
  } catch {
    // The note can still be shown once per page when storage is blocked.
  }
  if (!note.showModal) return;
  note.addEventListener('close', () => {
    note.remove();
    $('room-title').focus({ preventScroll: true });
  }, { once: true });
  note.showModal();
  try { sessionStorage.setItem(key, '1'); } catch {}
}

function enter() {
  if (stage !== 'intro') return;
  $('intro').hidden = true;
  $('room-listen-slot').append($('room-listen'));
  resetRoom(false);
  syncVideo();
  $('room-title').focus();
  showOperatorNote();
}

$('press-key-btn').addEventListener('click', enter);
$('press-key-btn').hidden = $('room-listen').hidden = listen.hidden = false;
listen.addEventListener('click', async (event) => {
  if (!event.isTrusted || sound || stage === 'final') return;
  sound = true;
  const startingStage = stage;
  const started = await syncAudio();
  if (!sound) return;
  if (!started && startingStage === stage) {
    sound = false;
    syncAudio();
    return;
  }
  $('sound').hidden = false;
  dismissListen(listen, stage === 'room' ? $('mic') : $('sound'));
});
$('sound').addEventListener('click', () => {
  sound = false;
  syncAudio();
  listen.hidden = stage === 'final';
  if (!listen.hidden) listen.focus();
  $('sound').hidden = true;
});
$('mic').addEventListener('click', () => {
  clearTimeout(micTimer);
  glitch();
  blip(90, .4, .15);
  $('mic').classList.add('live');
  $('mic').setAttribute('aria-pressed', 'true');
  speak(greeting);
  type($('tx'), '> ' + greeting, 35);
  $('sys').textContent = 'SYS: MIC LIVE · UNKNOWN VOICE';
  micDone = true;
  renderLog();
  dial.disabled = false;
  $('th').textContent = 'Dial unlocked. Sweep slowly. Watch for a signal lock.';
  $('step').textContent = 'Tune the radio to find three signals.';
  micTimer = setTimeout(() => {
    $('mic').classList.remove('live');
    $('mic').setAttribute('aria-pressed', 'false');
    if ($('sys').textContent.includes('MIC LIVE')) $('sys').textContent = 'SYS: VOICE LOST';
  }, 9000);
});
dial.addEventListener('input', tune);
$('reset-puzzle').addEventListener('click', () => resetRoom(true));
$('decoder').addEventListener('submit', (event) => {
  event.preventDefault();
  if (found.size !== 3 || finalDelay) return;
  if (digits.map((input) => input.value).join('') !== solution) {
    glitch();
    blip(80, .5, .2);
    $('sys').textContent = 'SYS: DECODE FAILED';
    $('dh').textContent = 'ACCESS DENIED. The voice said: “as the signal rises.”';
    return;
  }
  const reveal = () => {
    finalDelay = null;
    stage = 'final';
    listen.hidden = true;
    $('fin').hidden = false;
    $('room').hidden = true;
    $('ft-accessible').textContent = ending;
    $('fin-title').focus();
    syncAudio();
    animateWave();
    speak('Thank you for answering.');
    type($('ft'), ending, 45, () => { $('home').hidden = false; });
  };
  glitch();
  [300, 400, 520, 700].forEach((frequency, i) => setTimeout(() => blip(frequency, .2, .1), i * 160));
  if (reduced.matches) reveal();
  else finalDelay = setTimeout(reveal, 1000);
});

setInterval(() => {
  if (stage === 'room' && !document.hidden && !reduced.matches && Math.random() < .35) glitch();
}, 6000);
setInterval(() => {
  if (stage !== 'room' || document.hidden || reduced.matches || Math.random() >= .4) return;
  $('shadow').style.opacity = '.9';
  shadowTimer = setTimeout(() => { $('shadow').style.opacity = '0'; }, 220 + Math.random() * 300);
}, 5000);
document.addEventListener('visibilitychange', () => {
  syncVideo();
  syncAudio();
  animateWave();
});
window.addEventListener('pagehide', () => {
  sound = false;
  $('sound').hidden = true;
  listen.hidden = stage === 'final';
  syncAudio();
  video.pause();
});
window.addEventListener('pageshow', (event) => { if (event.persisted) syncVideo(); });
reduced.addEventListener('change', () => {
  syncVideo();
  animateWave();
  if (!reduced.matches) return;
  clearTimeout(flashTimer);
  clearTimeout(shadowTimer);
  $('flick').style.opacity = $('shadow').style.opacity = '0';
  if (stage === 'final') type($('ft'), ending, 45, () => { $('home').hidden = false; });
});
syncVideo();
