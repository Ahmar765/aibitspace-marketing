import { useEffect } from 'react';

export default function useMotion() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cleanup = () => {};
    function initialize() {
      cleanup();
      if (media.matches) { document.body.classList.remove('motion-ready'); return; }
      document.body.classList.add('motion-ready');
      const timers = new Set();
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.querySelectorAll('[data-count]').forEach((counter) => {
            const target = Number(counter.dataset.count);
            const start = performance.now();
            const interval = setInterval(() => {
              const progress = Math.min((performance.now() - start) / 1100, 1);
              counter.textContent = Math.round(target * (1 - (1 - progress) ** 3));
              if (progress === 1) { clearInterval(interval); timers.delete(interval); }
            }, 30);
            timers.add(interval);
          });
          observer.unobserve(entry.target);
        }
      }, { threshold: .12 });
      document.querySelectorAll('.reveal, .campaign-card').forEach((el) => observer.observe(el));
      const hero = document.querySelector('.hero');
      const heroArt = document.querySelector('.hero-art');
      const reel = document.querySelector('.reel-screen');
      const serviceCards = Array.from(document.querySelectorAll('.service-card'));
      const about = document.querySelector('.about-statement');
      let frame;
      const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
      function update() {
        frame = null;
        const height = window.innerHeight;
        const y = window.scrollY;
        if (heroArt && hero && y < hero.offsetHeight) heroArt.style.transform = `translateY(${y * .2}px) scale(${1 + y * .00006})`;
        if (reel && window.innerWidth > 700) {
          const box = reel.getBoundingClientRect();
          reel.style.width = `${75 + clamp((height - box.top) / height, 0, 1) * 25}%`;
        }
        if (about) {
          const box = about.getBoundingClientRect();
          const progress = clamp((height * .8 - box.top) / (box.height + height * .2), 0, 1);
          about.style.color = `rgb(${Math.round(147 - progress * 100)} ${Math.round(147 - progress * 100)} ${Math.round(147 - progress * 100)})`;
        }
        serviceCards.forEach((card, index) => {
          const next = serviceCards[index + 1];
          if (!next) return;
          const box = next.getBoundingClientRect();
          const progress = clamp((height * .75 - box.top) / (height * .7), 0, 1);
          card.style.transform = `scale(${1 - progress * .045})`;
          card.style.filter = `brightness(${1 - progress * .35})`;
        });
      }
      function onScroll() { if (!frame) frame = requestAnimationFrame(update); }
      function onAnchor() { setTimeout(onScroll, 50); }
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      window.addEventListener('hashchange', onAnchor);
      update();
      cleanup = () => {
        observer.disconnect(); timers.forEach(clearInterval); cancelAnimationFrame(frame);
        window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
        window.removeEventListener('hashchange', onAnchor);
        if (heroArt) heroArt.style.transform = ''; if (reel) reel.style.width = ''; if (about) about.style.color = '';
        serviceCards.forEach((card) => { card.style.transform = ''; card.style.filter = ''; });
      };
    }
    initialize();
    media.addEventListener('change', initialize);
    return () => { cleanup(); media.removeEventListener('change', initialize); document.body.classList.remove('motion-ready'); };
  }, []);
}
