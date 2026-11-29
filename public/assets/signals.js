// Stable, local-only signal generation. No network requests or tracking.
export const FRAGMENTS = Object.freeze([
  {title:'Operator 07 / Final entry', text:'If you are hearing this, the address is already gone. I tried to save every missing page. Some things are better left unrecovered. Take the way home.'},
  {title:'Maintenance log / 03:11', text:'The clock on the wall stopped. The receiver did not. It keeps reading addresses that were never written. Yours is the latest.'},
  {title:'Archive room / Tape 19', text:'We found a page with no words, only a link back to the room we were standing in. We filed it under impossible. The file is missing now.'},
  {title:'Relay 06 / Unsent notice', text:'A page can disappear without warning. A person should not have to disappear with it. We left a working route home for whoever arrives next.'},
  {title:'Night desk / Incoming call', text:'Someone called to ask where the old internet went. I told them to follow the signal. They asked why it sounded like my voice.'},
  {title:'Emergency channel / Last pulse', text:'The station is closing. If the receiver still lights up, remember: a broken address is not a dead end. The door marked Home still works.'},
  {title:'Field report / Empty directory', text:'The corridor had a door for every forgotten address. Behind the last one was a small radio, already tuned to your arrival.'},
  {title:'Tape zero / Unknown speaker', text:'You are not the first visitor to arrive here. We kept the lights on for you. Please leave them on for the next one.'}
]);
export function hashPath(path){let hash=2166136261;for(const character of path){hash=Math.imul(hash^character.codePointAt(0),16777619);}return hash>>>0;}
export function makeSignal(path){const hash=hashPath(path);const target=330+hash%141;return {id:hash.toString(16).toUpperCase().padStart(8,'0'),target,initial:target<400?target+34:target-34,fragment:FRAGMENTS[(hash>>>8)%FRAGMENTS.length]};}
export function signalStrength(value,target){return Math.max(0,Math.round(100-Math.abs(value-target)*2.5));}
export function isLocked(value,target){return Math.abs(value-target)<=1;}
export const ROUTES=Object.freeze([{path:'/about',label:'About the station'},{path:'/archive',label:'Transmission archive'}]);
export function distance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next;}return prev[b.length];}
export function suggestRoute(path){if(path.length>200)return null;let normalized;try{normalized=decodeURIComponent(path).toLowerCase().replace(/\/+$/,'');}catch{return null;}const first='/'+normalized.split('/').filter(Boolean)[0];if(first==='/undefined')return null;const ranked=ROUTES.map(route=>({...route,score:distance(first,route.path)})).sort((a,b)=>a.score-b.score);return ranked[0].score<=2&&ranked[0].score<ranked[1].score?ranked[0]:null;}
