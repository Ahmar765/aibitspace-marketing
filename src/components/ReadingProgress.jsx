import React, { useEffect, useRef, useState } from 'react';

export default function ReadingProgress() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let frame = null;
    function update() {
      frame = null;
      const maximum = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      ref.current?.style.setProperty('--read-angle', `${Math.min(1, Math.max(0, window.scrollY / maximum)) * 360}deg`);
      setVisible(window.scrollY > window.innerHeight * .9);
    }
    function schedule() { if (frame === null) frame = requestAnimationFrame(update); }
    update();window.addEventListener('scroll', schedule, { passive: true });window.addEventListener('resize', schedule);
    return () => { cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule); };
  }, []);
  return <a ref={ref} href="#home" className={`reading-return${visible ? ' reading-return--visible' : ''}`} aria-label="Back to top" title="Back to top" tabIndex={visible ? 0 : -1}><span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 14 6-6 6 6M12 8v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span></a>;
}
