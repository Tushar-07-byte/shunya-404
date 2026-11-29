import {makeSignal,signalStrength,isLocked} from './signals.js';
import {selectTransmission} from './lore.js';
const $=id=>document.getElementById(id);
const path=location.pathname; // Never read query parameters, which may contain sensitive data.
const signal=makeSignal(path);
const transmission=selectTransmission(path);
const tuner=$('tuner');let recovered=false;
const display=value=>(value/10).toFixed(1);
$('lost-path').textContent=path.length>240?path.slice(0,237)+'…':path;
$('incident-id').textContent='/ '+signal.id;
$('clue').textContent=`The worn label reads ${display(signal.target)} MHz. Tune to that frequency.`;
function draw(value,strength,locked){const points=[];for(let i=0;i<=180;i++){const noise=Math.sin(i*2.31+value*.071)*Math.cos(i*.47+value*.03);const y=50+(locked?Math.sin(i*.23)*19:noise*(39-strength*.25)+Math.sin(i*.22)*strength*.16);points.push(`${i*2},${y.toFixed(2)}`);}$('wave-line').setAttribute('points',points.join(' '));$('wave-line').setAttribute('stroke',locked?'#b3dbad':'#d98776');}
function update(raw){const value=Math.min(500,Math.max(300,Math.round(Number(raw))));tuner.value=String(value);tuner.setAttribute('aria-valuetext',`${display(value)} megahertz`);$('frequency').textContent=display(value);$('minus').disabled=value===300;$('plus').disabled=value===500;
const strength=signalStrength(value,signal.target),locked=isLocked(value,signal.target);
$('strength-text').textContent=`${strength}%`;$('meter-fill').style.width=`${strength}%`;$('signal-state').textContent=locked?'SIGNAL LOCKED':'SEARCHING';$('needle').setAttribute('transform',`rotate(${(value-300)/200*260-130} 90 90)`);document.querySelector('.receiver').classList.toggle('locked',locked);draw(value,strength,locked);
$('feedback').textContent=locked?'Signal locked. Read the recovered fragment below.':recovered?'Fragment recovered below. Keep tuning or reset.':strength>=75?'Signal nearby. Try fine tuning.':strength>=35?'Interference fading. Keep tuning.':'Move the tuner to locate the lost broadcast.';
if(locked&&!recovered){
  recovered=true;
  $('fragment-title').textContent=transmission.title;
  $('fragment-text').textContent=transmission.message;
  $('fragment').hidden=false;
  $('announcement').textContent=`Transmission recovered. ${transmission.title}.`;
}}
tuner.addEventListener('input',()=>update(tuner.value));$('minus').addEventListener('click',()=>update(Number(tuner.value)-1));$('plus').addEventListener('click',()=>update(Number(tuner.value)+1));
$('hint').addEventListener('click',()=>{const open=$('clue').hidden;$('clue').hidden=!open;$('hint').setAttribute('aria-expanded',String(open));});
$('reset').addEventListener('click',()=>{recovered=false;$('fragment').hidden=true;$('clue').hidden=true;$('hint').setAttribute('aria-expanded','false');update(signal.initial);$('announcement').textContent='Receiver reset.';});
update(signal.initial);$('controls').hidden=false;
