import assert from 'node:assert/strict';
import { createIntroSequence } from '../src/lib/introSequence.js';

function simulation(reduced = false) {
  let clock = 0, next = 0;
  const tasks = new Map(), events = [];
  const sequence = createIntroSequence({
    now: () => clock,
    schedule: (callback, delay) => { tasks.set(++next, { callback, at: clock + delay }); return next; },
    cancel: id => tasks.delete(id),
    onReveal: info => events.push({ type: 'reveal', at: clock, ...info }),
    onComplete: info => events.push({ type: 'complete', at: clock, ...info }),
    reduced,
  });
  return { sequence, events, advance(ms) {
    const end = clock + ms;
    for (;;) {
      const first = [...tasks.entries()].sort((a,b) => a[1].at - b[1].at)[0];
      if (!first || first[1].at > end) break;
      clock = first[1].at; tasks.delete(first[0]); first[1].callback();
    }
    clock = end;
  } };
}

const normal = simulation();normal.sequence.ready();normal.advance(2099);assert.equal(normal.sequence.state,'waiting');normal.advance(1);assert.equal(normal.sequence.state,'leaving');normal.advance(1050);assert.equal(normal.sequence.state,'complete');assert.deepEqual(normal.events.map(e=>e.at),[2100,3150]);
const slow = simulation();slow.advance(4300);assert.equal(slow.sequence.state,'complete','Unresolved resources must never trap visitors.');slow.sequence.ready();slow.advance(10000);assert.equal(slow.events.length,2);
const skipped = simulation();skipped.advance(80);skipped.sequence.skip();skipped.sequence.skip();skipped.sequence.ready();skipped.advance(350);assert.equal(skipped.sequence.state,'complete');assert.equal(skipped.events.length,2);assert.ok(skipped.events.every(event=>event.skipped),'Repeated skip presses must complete only once.');
const reduced = simulation(true);reduced.sequence.ready();reduced.advance(220);assert.equal(reduced.sequence.state,'complete','Reduced-motion visitors should bypass the cinematic delay.');
const disposed = simulation();disposed.sequence.ready();disposed.sequence.destroy();disposed.sequence.ready();disposed.sequence.skip();disposed.advance(10000);assert.equal(disposed.events.length,0,'Unmounted intros must not trigger callbacks or lock the next render.');
console.log('PASS: complete intro timing, resource deadline, repeated skip, reduced motion, and unmount cleanup.');
