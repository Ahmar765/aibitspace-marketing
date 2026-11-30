// Time bounds are independent of image or font promises, so a failed resource
// can never leave the introduction covering the website indefinitely.
export function createIntroSequence({ now, schedule, cancel, onReveal, onComplete, reduced = false }) {
  const started = now();
  const timers = new Set();
  let state = 'waiting';
  let readySeen = false;
  function later(callback, delay) {
    const id = schedule(() => { timers.delete(id); callback(); }, delay);
    timers.add(id);
  }
  function clearTimers() { timers.forEach(cancel); timers.clear(); }
  function leave(skipped = false) {
    if (state !== 'waiting') return;
    clearTimers(); state = 'leaving'; onReveal({ skipped });
    later(() => { state = 'complete'; onComplete({ skipped }); }, reduced ? 140 : skipped ? 350 : 1050);
  }
  later(() => leave(), reduced ? 500 : 3250);
  return {
    ready() {
      if (state !== 'waiting' || readySeen) return;
      readySeen = true;
      later(() => leave(), Math.max(0, (reduced ? 80 : 2100) - (now() - started)));
    },
    skip() { leave(true); },
    destroy() { clearTimers(); state = 'destroyed'; },
    get state() { return state; },
  };
}
