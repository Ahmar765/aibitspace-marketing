import React, { useEffect, useRef, useState } from 'react';
import { createIntroSequence } from '../lib/introSequence';
import './splash.css';

const letters = Array.from('AibitSpace');
const rays = Array.from({ length: 8 }, (_, index) => index);

function SignalMark() {
  return <svg className="splash-signal" viewBox="0 0 160 160" fill="none" aria-hidden="true">
    <circle className="splash-signal__circle" cx="80" cy="80" r="72" />
    {rays.map(index => <path key={index} className="splash-signal__ray" d="M80 65V17" transform={`rotate(${index * 45} 80 80)`} style={{ '--ray': index }} />)}
    <circle className="splash-signal__core" cx="80" cy="80" r="4" />
  </svg>;
}

export default function SplashScreen({ onReveal, onComplete }) {
  const [leaving, setLeaving] = useState(false);
  const [fastExit, setFastExit] = useState(false);
  const controller = useRef(null);
  const skipButton = useRef(null);

  useEffect(() => {
    let disposed = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sequence = createIntroSequence({
      now: () => performance.now(),
      schedule: (callback, delay) => window.setTimeout(callback, delay),
      cancel: id => window.clearTimeout(id),
      reduced,
      onReveal: ({ skipped }) => { setFastExit(skipped); setLeaving(true); onReveal(); },
      onComplete,
    });
    controller.current = sequence;
    const hero = new Image();
    const imageReady = new Promise(resolve => {
      hero.onload = () => { if (hero.decode) hero.decode().catch(() => {}).finally(resolve); else resolve(); };
      hero.onerror = resolve;
      hero.src = new URL(`${import.meta.env.BASE_URL}assets/hero-visor.png`, document.baseURI).href;
      if (hero.complete) resolve();
    });
    const fontsReady = document.fonts?.ready || Promise.resolve();
    Promise.allSettled([imageReady, fontsReady]).then(() => { if (!disposed) sequence.ready(); });
    function onKey(event) {
      if (event.key === 'Escape') { event.preventDefault(); sequence.skip(); }
      if (event.key === 'Tab') { event.preventDefault(); skipButton.current?.focus({ preventScroll: true }); }
    }
    document.addEventListener('keydown', onKey);
    skipButton.current?.focus({ preventScroll: true });
    return () => { disposed = true; sequence.destroy(); hero.onload = null; hero.onerror = null; document.removeEventListener('keydown', onKey); };
  }, [onReveal, onComplete]);

  return <div className={`splash-screen${leaving ? ' splash-screen--leaving' : ''}${fastExit ? ' splash-screen--fast' : ''}`} role="dialog" aria-modal="true" aria-labelledby="splash-title" aria-describedby="splash-description">
    <h2 id="splash-title" className="sr-only">Welcome to AibitSpace</h2>
    <p id="splash-description" className="sr-only">An animated brand introduction. Skip the intro or press Escape to enter the website.</p>
    <div className="splash-shutter splash-shutter--top" aria-hidden="true" />
    <div className="splash-shutter splash-shutter--bottom" aria-hidden="true" />
    <div className="splash-atmosphere" aria-hidden="true"><div className="splash-grid" /><div className="splash-aura" /><div className="splash-horizon" /><div className="splash-grain" /></div>
    <div className="splash-topline" aria-hidden="true"><span className="splash-studio">✳ <span>AibitSpace</span><small>BRAND + PERFORMANCE</small></span><span className="splash-location">Independent minds.<br />Worldwide impact.</span></div>
    <div className="splash-composition" aria-hidden="true">
      <div className="splash-orbit-system">
        <div className="splash-orbit splash-orbit--outer" />
        <div className="splash-orbit splash-orbit--inner" />
        <div className="splash-sphere"><div className="splash-sphere__reflection" /><SignalMark /></div>
        <div className="splash-orbit splash-orbit--signal"><span /></div>
        <span className="splash-orbit-label splash-orbit-label--left">A CLEAR DIRECTION</span><span className="splash-orbit-label splash-orbit-label--right">A WORLD OF POSSIBILITY</span>
      </div>
      <div className="splash-wordmark">{letters.map((letter, index) => <span className="splash-letter-mask" key={index}><span className="splash-letter" style={{ '--letter': index }}>{letter}</span></span>)}<sup>®</sup></div>
      <div className="splash-strapline"><span>Strategy.</span><span>Creativity.</span><em>Momentum.</em></div>
      <div className="splash-caption"><span />Make space for what’s next.<span /></div>
    </div>
    <div className="splash-bottomline"><div className="splash-signature" aria-hidden="true"><span>IDEAS INTO IMPACT.</span><div className="splash-time-track"><i /></div></div><span className="splash-bottom-note" aria-hidden="true">A different perspective starts here.</span><button ref={skipButton} className="splash-skip" type="button" onClick={() => controller.current?.skip()}>Skip intro <kbd>Esc</kbd></button></div>
  </div>;
}
