import test from 'node:test';import assert from 'node:assert/strict';import {makeSignal,signalStrength,isLocked,suggestRoute} from '../public/assets/signals.js';
test('same pathname produces stable signal',()=>assert.deepEqual(makeSignal('/archive/sector-13'),makeSignal('/archive/sector-13')));
test('different paths vary',()=>assert.notEqual(makeSignal('/one').target,makeSignal('/two').target));
test('targets accessible within dial, starting outside lock',()=>{for(let i=0;i<500;i++){const s=makeSignal('/'+i);assert.ok(s.target>=330&&s.target<=470);assert.ok(s.initial>=300&&s.initial<=500);assert.ok(!isLocked(s.initial,s.target));}});
test('strength and tolerance',()=>{assert.equal(signalStrength(404,404),100);assert.equal(signalStrength(300,500),0);assert.ok(isLocked(403,404));assert.ok(!isLocked(402,404));});
test('suggestions only known safe routes',()=>{assert.equal(suggestRoute('/abotu').path,'/about');assert.equal(suggestRoute('/archive/old').path,'/archive');assert.equal(suggestRoute('/nonsense'),null);assert.equal(suggestRoute('/%zz'),null);assert.equal(suggestRoute('/'+'x'.repeat(300)),null);});
