import {makeSignal,signalStrength,isLocked} from './signals.js';
import {selectTransmission} from './lore.js';
import {language} from './language.js';
const $=id=>document.getElementById(id);
const path=location.pathname; // Never read query parameters, which may contain sensitive data.
const signal=makeSignal(path);
const transmission=selectTransmission(path);
const tuner=$('tuner');let recovered=false;
const display=value=>(value/10).toFixed(1);
// Use MHz in the native control and tenths of MHz in the signal model.
const readTuner = () => Math.round(Number(tuner.value) * 10);
$('lost-path').textContent=path.length>240?path.slice(0,237)+'…':path;
$('incident-id').textContent='/ '+signal.id;

function renderHint(locale) {
  const clue = $('clue');
  clue.lang = locale;
  clue.textContent = language.t('tuneHint', {frequency: display(signal.target)});
}

function renderSignalCopy(value, strength, locked) {
  const locale = language.getLanguage();
  tuner.setAttribute('aria-valuetext', language.t('frequencyValue', {frequency: display(value)}));
  const state = $('signal-state');
  state.lang = locale;
  state.textContent = language.t(locked ? 'signalLocked' : 'signalSearching');
  const feedback = $('feedback');
  feedback.lang = locale;
  const key = locked ? 'receiverLocked' : recovered ? 'receiverRecovered'
    : strength >= 75 ? 'receiverNearby' : strength >= 35 ? 'receiverFading' : 'receiverStart';
  feedback.textContent = language.t(key);
}

function renderTransmission(locale) {
  const title = $('fragment-title');
  const message = $('fragment-text');
  title.lang = locale;
  message.lang = locale;
  title.textContent = locale === 'hi' ? transmission.titleHi : transmission.title;
  message.textContent = locale === 'hi' ? transmission.messageHi : transmission.message;
}

function announce(key, values) {
  const announcement = $('announcement');
  announcement.lang = language.getLanguage();
  announcement.textContent = language.t(key, values);
}
function draw(value,strength,locked){const points=[];for(let i=0;i<=180;i++){const noise=Math.sin(i*2.31+value*.071)*Math.cos(i*.47+value*.03);const y=50+(locked?Math.sin(i*.23)*19:noise*(39-strength*.25)+Math.sin(i*.22)*strength*.16);points.push(`${i*2},${y.toFixed(2)}`);}$('wave-line').setAttribute('points',points.join(' '));$('wave-line').setAttribute('stroke',locked?'#b3dbad':'#d98776');}
function update(raw){const value=Math.min(500,Math.max(300,Math.round(Number(raw))));tuner.value=display(value);$('frequency').textContent=display(value);$('minus').disabled=value===300;$('plus').disabled=value===500;
const strength=signalStrength(value,signal.target),locked=isLocked(value,signal.target);
$('strength-text').textContent=`${strength}%`;$('meter-fill').style.width=`${strength}%`;$('needle').setAttribute('transform',`rotate(${(value-300)/200*260-130} 90 90)`);document.querySelector('.receiver').classList.toggle('locked',locked);draw(value,strength,locked);
renderSignalCopy(value, strength, locked);
if(locked&&!recovered){
  recovered=true;
  renderTransmission(language.getLanguage());
  const fragment = $('fragment');
  fragment.setAttribute('data-transmission-id', transmission.id);
  fragment.hidden = false;
  announce('recoveryAnnouncement', {title: $('fragment-title').textContent});
}}
tuner.addEventListener('input',()=>update(readTuner()));$('minus').addEventListener('click',()=>update(readTuner()-1));$('plus').addEventListener('click',()=>update(readTuner()+1));
$('hint').addEventListener('click',()=>{const open=$('clue').hidden;$('clue').hidden=!open;$('hint').setAttribute('aria-expanded',String(open));});
$('reset').addEventListener('click',()=>{recovered=false;$('fragment').hidden=true;$('clue').hidden=true;$('hint').setAttribute('aria-expanded','false');update(signal.initial);announce('receiverReset');});
renderHint(language.getLanguage());
update(signal.initial);$('controls').hidden=false;
language.subscribe((locale) => {
  const value = readTuner();
  renderHint(locale);
  renderSignalCopy(value, signalStrength(value, signal.target), isLocked(value, signal.target));
  if (recovered) renderTransmission(locale);
});
