/** Frame-rate-independent easing that writes to the native page scroll. */
export function createScrollDriver({ read, max, write, request, cancel, now }) {
  let frame = null, target = read(), position = target, lastTime = now();
  let response = 105, complete = null;
  const clamp = value => Math.min(Math.max(value, 0), Math.max(0, max()));
  function tick(time) {
    frame = null;
    const dt = Math.min(Math.max(time - lastTime, 1), 64);
    lastTime = time;
    target = clamp(target); position = clamp(position);
    const distance = target - position;
    if (Math.abs(distance) < 0.35) {
      position = target; write(position);
      const callback = complete; complete = null; callback?.();
      return;
    }
    position += distance * (1 - Math.exp(-dt / response));
    write(position); frame = request(tick);
  }
  function to(value, options = {}) {
    if (frame === null) position = read();
    target = clamp(value); response = options.response ?? 105;
    complete = options.onComplete ?? null;
    if (frame === null) { lastTime = now(); frame = request(tick); }
  }
  function stop() {
    if (frame !== null) cancel(frame);
    frame = null; complete = null; position = read(); target = position;
  }
  return { to, by(delta) { to((frame === null ? read() : target) + delta); }, stop,
    get position() { return position; }, get target() { return target; }, get active() { return frame !== null; } };
}
export function normalizeWheel(delta, mode, viewportHeight) {
  return delta * (mode === 1 ? 36 : mode === 2 ? viewportHeight : 1);
}
