import { useEffect } from 'react';
import { createScrollDriver, normalizeWheel } from '../lib/smoothScroll';

export default function useSmoothScroll() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose = () => {};
    function initialize() {
      dispose();
      if (preference.matches) return;
      const root = document.documentElement;
      root.classList.add('smooth-scroll');
      const driver = createScrollDriver({
        read: () => window.scrollY,
        max: () => document.documentElement.scrollHeight - window.innerHeight,
        write: top => window.scrollTo({ top, behavior: 'instant' }),
        request: callback => requestAnimationFrame(callback),
        cancel: frame => cancelAnimationFrame(frame), now: () => performance.now(),
      });
      let anchorFrame = null;
      function isNativeScrollArea(element, delta) {
        if (element?.closest('dialog, .menu-overlay, textarea, select, [data-native-scroll]')) return true;
        for (let node = element; node && node !== document.body; node = node.parentElement) {
          if (node.scrollHeight <= node.clientHeight + 1) continue;
          if (!/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
          if ((delta > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) || (delta < 0 && node.scrollTop > 0)) return true;
        }
        return false;
      }
      function onWheel(event) {
        if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
        if (document.body.classList.contains('locked') || isNativeScrollArea(event.target, event.deltaY)) return;
        if (root.scrollHeight <= window.innerHeight) return;
        event.preventDefault();
        driver.by(normalizeWheel(event.deltaY, event.deltaMode, window.innerHeight));
      }
      function onAnchor(event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor || anchor.hasAttribute('download') || anchor.target === '_blank') return;
        const hash = anchor.getAttribute('href');
        if (hash.length < 2) return;
        let target;
        try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
        if (!target) return;
        event.preventDefault(); driver.stop();
        if (anchorFrame !== null) cancelAnimationFrame(anchorFrame);
        // Wait for React to close overlays and release the page's scroll lock.
        anchorFrame = requestAnimationFrame(() => {
          anchorFrame = null;
          if (window.location.hash !== hash) history.pushState(null, '', hash);
          const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
          driver.to(target.getBoundingClientRect().top + window.scrollY - padding, {
            response: 155,
            onComplete: () => {
              if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
              target.focus({ preventScroll: true });
            },
          });
        });
      }
      function onNativeScroll() {
        if (driver.active && Math.abs(window.scrollY - driver.position) > 2) driver.stop();
      }
      function onKey(event) {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) driver.stop();
      }
      const stop = () => driver.stop();
      window.addEventListener('wheel', onWheel, { passive: false });
      document.addEventListener('click', onAnchor);
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      window.addEventListener('keydown', onKey);
      window.addEventListener('pointerdown', stop, { passive: true });
      window.addEventListener('touchstart', stop, { passive: true });
      window.addEventListener('popstate', stop);
      document.addEventListener('visibilitychange', stop);
      dispose = () => {
        driver.stop(); if (anchorFrame !== null) cancelAnimationFrame(anchorFrame);
        root.classList.remove('smooth-scroll');
        window.removeEventListener('wheel', onWheel); document.removeEventListener('click', onAnchor);
        window.removeEventListener('scroll', onNativeScroll); window.removeEventListener('keydown', onKey);
        window.removeEventListener('pointerdown', stop); window.removeEventListener('touchstart', stop);
        window.removeEventListener('popstate', stop); document.removeEventListener('visibilitychange', stop);
      };
    }
    initialize(); preference.addEventListener('change', initialize);
    return () => { dispose(); preference.removeEventListener('change', initialize); };
  }, []);
}
