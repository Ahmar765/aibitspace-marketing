import React, { useEffect, useRef, useState } from 'react';
import './navigation.css';

const links = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Our work' },
  { id: 'services', label: 'Services' },
  { id: 'insights', label: 'Insights' },
];

export default function Navigation({ menuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const navRef = useRef(null);

  useEffect(() => {
    let frame = null;
    function update() {
      frame = null; setScrolled(window.scrollY > 8);
      const maximum = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      navRef.current?.style.setProperty('--nav-progress', Math.min(1, Math.max(0, window.scrollY / maximum)));
    }
    function onScroll() { if (frame === null) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
    for (const id of ['home', ...links.map(link => link.id), 'contact']) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); observer.disconnect(); };
  }, []);

  return <nav ref={navRef} className={`site-nav${scrolled ? ' site-nav--scrolled' : ''}`} aria-label="Main navigation" aria-hidden={!scrolled} inert={scrolled ? undefined : ''}>
    <a className="brand nav-brand" href="#home" aria-label="AibitSpace home">
      <svg className="nav-brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M3 20h34M8 8l24 24M8 32 32 8" stroke="currentColor" strokeWidth="1.7" /></svg>
      <span className="nav-brand-copy">AibitSpace<small>THE MARKETING AGENCY</small></span>
    </a>
    <div className="nav-links">{links.map(link => <a href={`#${link.id}`} key={link.id} aria-current={active === link.id ? 'location' : undefined}>{link.label}</a>)}</div>
    <div className="nav-actions">
      <a className="nav-talk" href="#contact">Let’s talk<span className="nav-talk-mark" aria-hidden="true">✳</span></a>
      <button className="menu-toggle nav-menu" type="button" aria-label={menuOpen ? 'Menu open' : 'Open navigation menu'} aria-controls="menu" aria-expanded={menuOpen}><span className="menu-icon" aria-hidden="true"><i /><i /></span><span>Menu</span></button>
    </div>
    <div className="nav-reading-track" aria-hidden="true"><i /></div>
  </nav>;
}
