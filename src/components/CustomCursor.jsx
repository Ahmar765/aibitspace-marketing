import React, { useEffect, useRef } from 'react';
import './cursor.css';

export default function CustomCursor({ enabled = true }) {
  const root = useRef(null);
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrast = window.matchMedia('(forced-colors: active)');
    let dispose = () => {};

    function initialize() {
      dispose();
      if (!enabled || !pointer.matches || reduced.matches || contrast.matches || !root.current) return;
      const html = document.documentElement;
      const cursor = root.current;
      const dotElement = dot.current;
      const ringElement = ring.current;
      let frame = null, scrollFrame = null, seen = false, visible = false;
      let x = 0, y = 0, ringX = 0, ringY = 0, previousTime = 0;
      let mode = 'default';

      function hide() {
        visible = false;
        cursor.dataset.visible = 'false';
        cursor.dataset.pressed = 'false';
        html.classList.remove('custom-cursor-active');
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
      }

      function classify(target) {
        if (!(target instanceof Element)) return null;
        if (document.pointerLockElement || target.closest('dialog, iframe, input, textarea, select, [contenteditable="true"], [data-native-cursor], :disabled, [aria-disabled="true"]')) return null;
        if (target.closest('[data-project]')) return 'view';
        if (target.closest('#play-reel')) return 'play';
        if (target.closest('a, button, summary, label, [role="button"], [role="radio"]')) return 'link';
        return 'default';
      }

      function setMode(next) {
        if (mode === next) return;
        mode = next; cursor.dataset.mode = next;
        label.current.textContent = next === 'view' ? 'View' : next === 'play' ? 'Play' : '';
      }

      function animate(time) {
        frame = null;
        if (!visible) return;
        const dt = Math.min(time - previousTime || 16, 64);
        previousTime = time;
        const alpha = 1 - Math.exp(-dt / 65);
        ringX += (x - ringX) * alpha;
        ringY += (y - ringY) * alpha;
        ringElement.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
        if (Math.abs(x - ringX) + Math.abs(y - ringY) > .15) frame = requestAnimationFrame(animate);
      }

      function showAt(target) {
        const next = classify(target);
        if (!next) { hide(); return; }
        setMode(next);
        if (!visible) {
          ringX = x; ringY = y; previousTime = performance.now();
          ringElement.style.transform = `translate3d(${x}px,${y}px,0)`;
        }
        dotElement.style.transform = `translate3d(${x}px,${y}px,0)`;
        visible = true;
        cursor.dataset.visible = 'true';
        // Hide the native pointer only after a replacement is positioned.
        html.classList.add('custom-cursor-active');
        if (frame === null) { previousTime = performance.now(); frame = requestAnimationFrame(animate); }
      }

      function move(event) {
        if (event.pointerType !== 'mouse') { hide(); return; }
        seen = true; x = event.clientX; y = event.clientY;
        showAt(event.target);
      }
      function down(event) { if (event.pointerType === 'mouse' && visible && classify(event.target)) cursor.dataset.pressed = 'true'; else hide(); }
      function up() { cursor.dataset.pressed = 'false'; }
      function leave() { seen = false; hide(); }
      function onScroll() {
        if (!seen || scrollFrame !== null) return;
        scrollFrame = requestAnimationFrame(() => { scrollFrame = null; if (seen) showAt(document.elementFromPoint(x,y)); });
      }
      function onKey(event) { if (event.key === 'Tab') { seen = false; hide(); } }
      function onFocus(event) { if (!classify(event.target)) hide(); }

      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', down, { passive: true });
      window.addEventListener('pointerup', up, { passive: true });
      document.addEventListener('pointerleave', leave);
      window.addEventListener('blur', leave);
      document.addEventListener('visibilitychange', leave);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('keydown', onKey);
      document.addEventListener('focusin', onFocus);
      window.addEventListener('contextmenu', leave);

      dispose = () => {
        leave(); if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
        window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);
        document.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);document.removeEventListener('visibilitychange',leave);
        window.removeEventListener('scroll',onScroll);window.removeEventListener('keydown',onKey);
        document.removeEventListener('focusin',onFocus);window.removeEventListener('contextmenu',leave);
      };
    }

    initialize();
    pointer.addEventListener('change', initialize);reduced.addEventListener('change',initialize);contrast.addEventListener('change',initialize);
    return () => { dispose();pointer.removeEventListener('change',initialize);reduced.removeEventListener('change',initialize);contrast.removeEventListener('change',initialize); };
  }, [enabled]);

  return <div ref={root} className="custom-cursor" data-mode="default" data-visible="false" data-pressed="false" aria-hidden="true">
    <div ref={dot} className="custom-cursor-dot"><i /></div>
    <div ref={ring} className="custom-cursor-ring"><div className="custom-cursor-shape"><span ref={label} className="custom-cursor-label" /></div></div>
  </div>;
}
