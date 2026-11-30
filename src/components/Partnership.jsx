import React, { useState } from 'react';
import { commitments } from '../data/content';

export default function Partnership() {
  const [index, setIndex] = useState(0);
  const item = commitments[index];
  const change = (step) => setIndex((current) => (current + step + commitments.length) % commitments.length);
  return <section className="testimonial-section section-pad" id="partnership"><div className="wrap">
    <div className="section-heading"><div><h2>Big agency thinking.<br /><em>Same-team energy.</em></h2></div>
      <div className="slider-controls"><span aria-live="polite">{String(index + 1).padStart(2, '0')} / 03</span><button onClick={() => change(-1)} aria-label="Previous agency commitment">←</button><button onClick={() => change(1)} aria-label="Next agency commitment">→</button></div></div>
    <div className="quote-stage"><span className="quote-mark" aria-hidden="true">“</span><blockquote key={index} aria-live="polite">{item.quote}</blockquote><div className="quote-author"><span className="author-mark">✳</span><p><strong>{item.title}</strong><span>The AibitSpace commitment</span></p></div></div>
  </div></section>;
}
