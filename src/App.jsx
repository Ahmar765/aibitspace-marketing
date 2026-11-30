import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Hero, Menu, Brands, Stats, About, Portfolio, Reel, Services, Faq, Insights, Platforms, Footer } from './components/Sections';
import Contact from './components/Contact';
import Partnership from './components/Partnership';
import ContentModal from './components/ContentModal';
import ReelModal from './components/ReelModal';
import useMotion from './hooks/useMotion';
import useSmoothScroll from './hooks/useSmoothScroll';
import { agency } from './data/content';
import { getContactEndpoint, sendInquiry } from './lib/contact';
import SplashScreen from './components/SplashScreen';
import Navigation from './components/Navigation';
import StrategyFinder from './components/StrategyFinder';
import ReadingProgress from './components/ReadingProgress';
import usePremiumInteractions from './hooks/usePremiumInteractions';
import CustomCursor from './components/CustomCursor';

export default function App() {
  const [introStage, setIntroStage] = useState('playing');
  const introActive = introStage !== 'complete';
  const revealWebsite = useCallback(() => setIntroStage('leaving'), []);
  const completeIntro = useCallback(({ skipped } = {}) => {
    setIntroStage('complete');
    if (skipped) requestAnimationFrame(() => {
      const heading = document.querySelector('.hero h1');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    });
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [content, setContent] = useState(null);
  const [reelOpen, setReelOpen] = useState(false);
  const [brief, setBrief] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [projectDirection, setProjectDirection] = useState(null);
  const chooseDirection = useCallback(direction => { setProjectDirection(direction); setBrief(''); setStatus(''); }, []);
  const endpoint = getContactEndpoint();
  const menuTrigger = useRef(null);
  useSmoothScroll();
  useMotion();
  usePremiumInteractions();

  useEffect(() => {
    document.body.classList.toggle('locked', introActive || menuOpen || Boolean(content) || reelOpen);
    document.body.classList.toggle('intro-playing', introStage === 'playing');
    document.body.classList.toggle('intro-active', introActive);
    return () => document.body.classList.remove('locked', 'intro-playing', 'intro-active');
  }, [introActive, introStage, menuOpen, content, reelOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const overlay = document.querySelector('#menu');
    const focusables = Array.from(overlay.querySelectorAll('a, button'));
    focusables[0]?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { setMenuOpen(false); menuTrigger.current?.focus(); }
      if (event.key === 'Tab') {
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  function handleClick(event) {
    const trigger = event.target.closest('button, a');
    if (!trigger) return;
    if (trigger.classList.contains('menu-toggle')) { menuTrigger.current = trigger; setMenuOpen(true); }
    if (trigger.classList.contains('menu-close')) { setMenuOpen(false); menuTrigger.current?.focus(); }
    if (trigger.matches('#menu a')) setMenuOpen(false);
    if (trigger.dataset.project) setContent({ type: 'project', id: trigger.dataset.project });
    if (trigger.dataset.article) setContent({ type: 'article', id: trigger.dataset.article });
    if (trigger.id === 'privacy-button') setContent({ type: 'privacy' });
    if (trigger.id === 'play-reel') setReelOpen(true);
    if (trigger.id === 'download-brief') downloadBrief();
  }

  async function prepareBrief(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const text = `AIBITSPACE — PROJECT BRIEF\nPrepared: ${new Date().toLocaleDateString()}\n\nName: ${data.name}\nEmail: ${data.email}\nCompany / Website: ${data.company || 'Not specified'}\nService: ${data.service}\nBudget: ${data.budget}\n\nYOUR AMBITION\n${data.message}\n\nPrepared locally on your device. This brief has not been submitted to AibitSpace.`;
    setBrief(text);
    if (endpoint) {
      setSending(true);
      setStatus('Sending your inquiry…');
      try {
        const result = await sendInquiry(endpoint, data);
        setBrief(text.replace('This brief has not been submitted to AibitSpace.', `Submitted to AibitSpace. Reference: ${result.reference || 'AibitSpace'}.`));
        setStatus(`Thank you — your inquiry has been sent. We’ll reply to your email. Reference: ${result.reference || 'AibitSpace'}.`);
        form.reset();
      } catch (error) {
        setStatus(error.message || 'Your inquiry could not be sent. Please try again, or download your brief below.');
      } finally { setSending(false); }
      return;
    }
    setStatus('Your brief is ready. Download it below — your details have stayed on your device.');
  }

  function downloadBrief() {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'AibitSpace-project-brief.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (agency.email) setStatus(`Brief downloaded. You can send it to ${agency.email}.`);
  }

  return <>
    <CustomCursor enabled={!introActive && !content && !reelOpen} />
    {introActive && <SplashScreen onReveal={revealWebsite} onComplete={completeIntro} />}
    <div onClick={handleClick} className={`site-stage${introStage === 'playing' ? ' site-stage--intro' : introStage === 'leaving' ? ' site-stage--revealing' : ''}`} inert={introActive ? '' : undefined} aria-hidden={introActive ? true : undefined}>
    <a className="skip-link" href="#main">Skip to content</a>
    <Navigation menuOpen={menuOpen} /><Hero /><Menu open={menuOpen} />
    <main id="main"><Brands /><Stats /><About /><Portfolio /><Reel /><Services /><StrategyFinder onChoose={chooseDirection} /><Partnership /><Faq /><Insights /><Contact onSubmit={prepareBrief} status={status} hasBrief={Boolean(brief)} sending={sending} emailEnabled={Boolean(endpoint)} direction={projectDirection} /><Platforms /></main>
    <Footer /><ContentModal content={content} onClose={() => setContent(null)} /><ReelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    <ReadingProgress />
    </div>
  </>;
}
