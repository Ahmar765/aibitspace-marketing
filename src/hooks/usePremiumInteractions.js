import { useEffect } from 'react';
import '../components/interactions.css';

export default function usePremiumInteractions() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let dispose = () => {};
    function initialize() {
      dispose();
      if (reduced.matches || !pointer.matches) return;
      document.body.classList.add('premium-interactions');
      const cleanups = [];
      function follow(element, paint, reset) {
        let frame = null, point = null;
        function move(event) {
          if (event.pointerType !== 'mouse' || document.body.classList.contains('locked')) return;
          point = { x: event.clientX, y: event.clientY };
          if (frame !== null) return;
          frame = requestAnimationFrame(() => {
            frame = null;
            const box = element.getBoundingClientRect();
            if (!box.width || !box.height) return;
            const x = Math.max(-.5, Math.min(.5, (point.x - box.left) / box.width - .5));
            const y = Math.max(-.5, Math.min(.5, (point.y - box.top) / box.height - .5));
            paint(element, x, y, box);
          });
        }
        function leave() { if (frame !== null) cancelAnimationFrame(frame); frame = null; reset(element); }
        element.addEventListener('pointermove', move, { passive: true });
        element.addEventListener('pointerleave', leave);
        element.addEventListener('blur', leave);
        cleanups.push(() => { leave(); element.removeEventListener('pointermove', move); element.removeEventListener('pointerleave', leave); element.removeEventListener('blur', leave); });
      }
      const remove = (element, names) => names.forEach(name => element.style.removeProperty(name));
      const hero = document.querySelector('.hero');
      if (hero) follow(hero, (element, x, y) => {
        element.style.setProperty('--hero-depth-x', `${x * 22}px`);
        element.style.setProperty('--hero-depth-y', `${y * 14}px`);
        element.style.setProperty('--hero-type-x', `${x * -5}px`);
        element.style.setProperty('--hero-light-x', `${(x + .5) * 100}%`);
        element.style.setProperty('--hero-light-y', `${(y + .5) * 100}%`);
      }, element => remove(element, ['--hero-depth-x','--hero-depth-y','--hero-type-x','--hero-light-x','--hero-light-y']));

      document.querySelectorAll('.campaign-image').forEach(card => {
        card.classList.add('depth-card');
        follow(card, (element, x, y) => {
          element.style.setProperty('--card-rx', `${y * -5}deg`);
          element.style.setProperty('--card-ry', `${x * 5}deg`);
          element.style.setProperty('--card-light-x', `${(x + .5) * 100}%`);
          element.style.setProperty('--card-light-y', `${(y + .5) * 100}%`);
          element.style.setProperty('--card-label-x', `${x * 7}px`);
          element.style.setProperty('--card-label-y', `${y * 7}px`);
        }, element => remove(element, ['--card-rx','--card-ry','--card-light-x','--card-light-y','--card-label-x','--card-label-y']));
        cleanups.push(() => card.classList.remove('depth-card'));
      });
      document.querySelectorAll('.nav-talk, .hero-title-line .pill, .faq-contact .pill, .contact-copy>.pill, .footer-intro>.pill').forEach(button => {
        button.classList.add('magnetic-button');
        follow(button, (element, x, y, box) => {
          element.style.setProperty('--magnet-x', `${x * 2 * Math.min(box.width * .05, 8)}px`);
          element.style.setProperty('--magnet-y', `${y * 2 * Math.min(box.height * .08, 5)}px`);
        }, element => remove(element, ['--magnet-x','--magnet-y']));
        cleanups.push(() => button.classList.remove('magnetic-button'));
      });
      dispose = () => { cleanups.forEach(cleanup => cleanup()); document.body.classList.remove('premium-interactions'); };
    }
    initialize();
    reduced.addEventListener('change', initialize);pointer.addEventListener('change', initialize);
    return () => { dispose(); reduced.removeEventListener('change', initialize);pointer.removeEventListener('change', initialize); };
  }, []);
}
