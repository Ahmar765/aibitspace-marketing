import React, { useState } from 'react';
import './strategy.css';

const directions = [
  { id:'brand', goal:'Build brand recognition', title:'Become the brand they remember.', description:'Start with a distinctive point of view. Then bring it to life consistently, wherever your audience spends time.', service:'Brand Strategy & Identity', message:'We want to build brand recognition. We would like to discuss positioning, creative direction, and a consistent content presence.', lead:'Brand Strategy & Identity', support:'Social Media & Content', refine:'Creative campaign testing', tone:'#ff6b2c', symbol:'✳', node:'BRAND' },
  { id:'leads', goal:'Generate qualified leads', title:'Turn the right attention into action.', description:'Connect high-intent media with a clear landing-page story. Learn which messages attract the people you actually want to reach.', service:'Performance Marketing', message:'We want to generate qualified leads. We would like to discuss paid media, organic search, and landing-page conversion.', lead:'Performance Marketing', support:'SEO & Organic Growth', refine:'Landing-page conversion', tone:'#c8beff', symbol:'↗', node:'DEMAND' },
  { id:'retention', goal:'Bring customers back', title:'Make the next purchase feel natural.', description:'Build useful conversations beyond the first conversion. Give people relevant reasons to return, with a brand experience that feels connected.', service:'Conversion & Retention', message:'We want to improve customer retention. We would like to discuss email marketing, lifecycle journeys, and conversion improvements.', lead:'Conversion & Retention', support:'Brand & customer messaging', refine:'Email & lifecycle testing', tone:'#c9ee96', symbol:'∞', node:'LOYALTY' },
];

export default function StrategyFinder({ onChoose }) {
  const [selected, setSelected] = useState('leads');
  const direction = directions.find(item => item.id === selected);
  return <section className="strategy-section section-pad" id="strategy"><div className="wrap">
    <div className="section-heading reveal"><div><h2>Your ambition.<br /><em>A clearer direction.</em></h2></div><p>Choose what matters most right now.<br />See where we’d start.</p></div>
    <div className="strategy-workbench" style={{ '--strategy-tone':direction.tone }}>
      <div className="strategy-decisions"><fieldset className="strategy-goals"><legend>Your next priority</legend>{directions.map(item=><label className={selected===item.id?'strategy-goal strategy-goal--selected':'strategy-goal'} key={item.id}><input type="radio" name="strategy-goal" value={item.id} checked={selected===item.id} onChange={()=>setSelected(item.id)} /><span className="strategy-radio" aria-hidden="true" /><span>{item.goal}</span></label>)}</fieldset>
        <div className="strategy-answer" key={direction.id} aria-live="polite" aria-atomic="true"><span className="strategy-answer-label">A starting direction</span><h3>{direction.title}</h3><p>{direction.description}</p></div>
        <a href="#contact" className="strategy-discuss" onClick={()=>onChoose({service:direction.service,message:direction.message})}>Discuss this direction<span aria-hidden="true">✳</span></a>
        <p className="strategy-note">A conversation starter. We’ll shape the actual plan around your brand, audience, and goals.</p>
      </div>
      <div className="strategy-plan"><div className="strategy-orbit" aria-hidden="true"><div className="strategy-orbit-ring strategy-orbit-ring--one" /><div className="strategy-orbit-ring strategy-orbit-ring--two" /><div className="strategy-orbit-core" key={direction.id}><span>{direction.symbol}</span><small>{direction.node}</small></div><span className="strategy-orbit-node node-creative">CREATIVE</span><span className="strategy-orbit-node node-audience">AUDIENCE</span><span className="strategy-orbit-node node-insight">INSIGHT</span></div>
        <div className="strategy-priorities" aria-live="polite"><div><span>Lead with</span><strong>{direction.lead}</strong></div><div><span>Build around</span><strong>{direction.support}</strong></div><div><span>Keep improving</span><strong>{direction.refine}</strong></div></div>
      </div>
    </div>
  </div></section>;
}
