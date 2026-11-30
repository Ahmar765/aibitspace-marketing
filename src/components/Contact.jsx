import React, { useEffect, useRef } from 'react';
import { agency } from '../data/content';

const services = ['Brand Strategy & Identity','Performance Marketing','Social Media & Content','SEO & Organic Growth','Conversion & Retention','An integrated marketing partner'];
const budgets = ['Under $2k','$2k–5k','$5k–10k','$10k–20k','$20k+','Let’s discuss'];

export default function Contact({ onSubmit, status, hasBrief, sending, emailEnabled, direction }) {
  const formRef = useRef(null);
  const suggestedValues = useRef({});
  const editedFields = useRef(new Set());
  useEffect(() => {
    if (!direction || !formRef.current) return;
    for (const field of ['service','message']) {
      const input = formRef.current.elements.namedItem(field);
      // A suggested plan must never replace text the visitor has written.
      if (input && (!input.value.trim() || (!editedFields.current.has(field) && input.value === suggestedValues.current[field]))) {
        input.value = direction[field];
        suggestedValues.current[field] = direction[field];
        editedFields.current.delete(field);
      }
    }
  }, [direction]);
  function rememberVisitorEdit(event) {
    if (['service','message'].includes(event.target.name)) editedFields.current.add(event.target.name);
  }
  return <section className="contact-section dark section-pad" id="contact"><div className="contact-grid wrap">
    <div className="contact-copy reveal"><h2>Make space<br />for <em>what’s next.</em></h2><h3>Let’s build something that moves you.</h3><p>A brand to launch? A growth challenge to untangle?<br />Tell us where you are, and where you want to go.</p><a className="pill light" href="#project-form"><span className="pill-icon">↗</span>Start a conversation</a>
      {agency.email && <a className="contact-email" href={`mailto:${agency.email}`}>{agency.email}</a>}
      <div className="contact-signature"><span>✳</span><p>AibitSpace<br /><small>Your next marketing partner.</small></p></div>
      <p className="form-note">{emailEnabled ? 'Tell us a little about your plans. We’ll reply to the email address you provide.' : <>This preview prepares your project brief on your device.<br />No information is sent to a server.</>}</p>
    </div>
    <form ref={formRef} className="project-form" id="project-form" onSubmit={onSubmit} onChange={rememberVisitorEdit} onReset={()=>{editedFields.current.clear();suggestedValues.current={};}} aria-busy={sending}>
      <div className="form-row"><label>Your name<input name="name" autoComplete="name" placeholder="What should we call you?" required maxLength="100" /></label><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength="254" /></label></div>
      <div className="form-row"><label>Company / website<input name="company" autoComplete="organization" placeholder="Tell us your brand" maxLength="200" /></label><label>What do you need?<select name="service" required defaultValue=""><option value="" disabled>Select a service</option>{services.map(item=><option key={item}>{item}</option>)}</select></label></div>
      <div className="form-trap" aria-hidden="true"><label>Leave this field blank<input name="website" tabIndex="-1" autoComplete="off" /></label></div>
      <fieldset><legend>Your monthly / project budget</legend><div className="budget-options">{budgets.map(item=><label key={item}><input type="radio" name="budget" value={item} required /><span>{item}</span></label>)}</div></fieldset>
      <label>What’s your ambition?<textarea name="message" placeholder="Your goals, your challenge, your next big idea…" required minLength="10" maxLength="5000" rows="4" /></label>
      <button className="pill light form-submit" type="submit" disabled={sending}><span className="pill-icon">↗</span>{sending ? 'Sending your inquiry…' : emailEnabled ? 'Send your inquiry' : 'Prepare project brief'}</button>
      <p className="form-status" id="form-status" role="status">{status}</p>
      <button type="button" id="download-brief" className="text-button" hidden={!hasBrief}>Download your project brief ↓</button>
    </form>
  </div></section>;
}
