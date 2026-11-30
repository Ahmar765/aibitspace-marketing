import React, { useEffect, useRef } from 'react';
import { projects, articles } from '../data/content';
import { getContactEndpoint } from '../lib/contact';

export default function ContentModal({ content, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (content && !ref.current.open) ref.current.showModal();
    if (!content && ref.current.open) ref.current.close();
  }, [content]);
  const project = content?.type === 'project' ? projects[content.id] : null;
  const article = content?.type === 'article' ? articles[content.id] : null;
  return <dialog ref={ref} className="content-dialog" aria-labelledby="dialog-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <button className="dialog-close" onClick={onClose} aria-label="Close dialog">×</button>
    {project && <article className="modal-content"><span className="eyebrow">{project.service}</span><span className="modal-label">Illustrative campaign concept</span><h2 id="dialog-title">{project.headline}</h2><p>{project.description}</p><div className="project-color" style={{ background: project.color, color: project.ink }}>{project.name}</div><h3>The challenge</h3><p>{project.challenge}</p><h3>The approach</h3><ul>{project.approach.map((item) => <li key={item}>{item}</li>)}</ul><h3>What comes next</h3><p>{project.next}</p><a href="#contact" className="pill black" onClick={onClose}><span className="pill-icon">↗</span>Build something like this</a></article>}
    {article && <article className="modal-content"><span className="eyebrow">Perspectives / {article.category}</span><h2 id="dialog-title">{article.title}</h2><p>{article.introduction}</p>{article.sections.map(([heading, paragraph]) => <section key={heading}><h3>{heading}</h3><p>{paragraph}</p></section>)}<a href="#contact" className="pill black" onClick={onClose}><span className="pill-icon">↗</span>Let’s talk about your brand</a></article>}
    {content?.type === 'privacy' && <article className="modal-content"><span className="eyebrow">Privacy / Website information</span><h2 id="dialog-title">A little clarity on your details.</h2><h3>Project inquiries</h3>{getContactEndpoint() ? <p>When you submit an inquiry, the details you enter are sent to this website’s contact endpoint and emailed to the agency’s configured inbox. The email can be retained in that inbox so the agency can respond to your request. The cPanel endpoint also keeps temporary request timestamps under a hashed identifier to limit repeated submissions. Hosting providers may keep normal server logs.</p> : <p>In this local preview, the form prepares a project brief in your browser. Nothing is sent to the agency or a server. You can download the brief as a text file. Its contents are not persisted after leaving or refreshing the page.</p>}<h3>External resources</h3><p>The page loads fonts from Google Fonts and selected campaign photographs from Unsplash. Those providers receive the connection information needed to serve their resources. This website does not include analytics, advertising pixels, or tracking cookies.</p><h3>Illustrative content</h3><p>Campaign brands and creative examples are concepts. The site does not claim those brands as clients. Agency statements describe the intended working approach and do not represent measured client results.</p><h3>Contact</h3><p>For questions about your inquiry or information you have shared, contact the agency through its published contact details.</p></article>}
  </dialog>;
}
