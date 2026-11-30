import assert from 'node:assert/strict';
import { createScrollDriver, normalizeWheel } from '../src/lib/smoothScroll.js';

function simulation(frameMs = 1000 / 60) {
  let current = 0, time = 0, next = 0;
  const queue = new Map(), positions = [];
  const driver = createScrollDriver({ read: () => current, max: () => 5000, write: y => { current = y; positions.push(y); }, request: fn => { queue.set(++next, fn); return next; }, cancel: id => queue.delete(id), now: () => time });
  return { driver, positions, get current() { return current; }, advance(ms) { const end = time + ms; while (time < end) { time += frameMs; const callbacks = [...queue.values()]; queue.clear(); callbacks.forEach(fn => fn(time)); } } };
}
const wheel = simulation();
wheel.driver.by(500);wheel.advance(100);
assert.ok(wheel.current > 100 && wheel.current < 500, 'Wheel input should ease rather than jump.');
wheel.driver.by(500);assert.equal(wheel.driver.target,1000,'Successive inputs should accumulate.');
wheel.advance(1500);assert.equal(wheel.current,1000);
assert.ok(wheel.positions.every((value,index,all) => index === 0 || value >= all[index-1]),'Forward movement should remain monotonic.');
wheel.driver.to(9000);wheel.advance(2000);assert.equal(wheel.current,5000,'Clamp bottom overscroll.');
wheel.driver.to(-1000);wheel.advance(2000);assert.equal(wheel.current,0,'Clamp top overscroll.');
wheel.driver.to(2000);wheel.advance(100);wheel.driver.stop();const stopped=wheel.current;wheel.advance(1000);assert.equal(wheel.current,stopped,'Native input must be able to cancel.');
let completed=0;wheel.driver.to(500,{onComplete:()=>completed++});wheel.advance(2000);assert.equal(completed,1);
const standard=simulation(1000/60),fast=simulation(1000/120);
standard.driver.to(1200);fast.driver.to(1200);standard.advance(500);fast.advance(500);
assert.ok(Math.abs(standard.current-fast.current)<3,'Easing should remain consistent at 60 Hz and 120 Hz.');
assert.equal(normalizeWheel(3,1,900),108);assert.equal(normalizeWheel(1,2,900),900);assert.equal(normalizeWheel(45,0,900),45);
console.log('PASS: eased wheel input, accumulation, bounds, interruption, anchor completion, 60/120 Hz consistency, and wheel normalization.');
