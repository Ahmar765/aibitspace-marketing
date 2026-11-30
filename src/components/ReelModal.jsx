import React, { useEffect, useRef, useState } from 'react';
import { reelScenes } from '../data/content';

export default function ReelModal({ open, onClose }) {
  const ref = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (open) { setElapsed(0); setPlaying(true); if (!ref.current.open) ref.current.showModal(); }
    else if (ref.current.open) ref.current.close();
  }, [open]);
  useEffect(() => {
    if (!open || !playing) return;
    let previous = performance.now();
    const interval = setInterval(() => { const now = performance.now(); const delta = now - previous; previous = now; setElapsed((time) => (time + delta) % 24000); }, 80);
    return () => clearInterval(interval);
  }, [open, playing]);
  const sceneIndex = Math.min(4, Math.floor(elapsed / 4800));
  const scene = reelScenes[sceneIndex];
  return <dialog ref={ref} className="reel-dialog" aria-labelledby="reel-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <button className="dialog-close" aria-label="Close reel" onClick={onClose}>×</button><h2 id="reel-title" className="sr-only">AibitSpace motion reel</h2>
    <div className="reel-player" style={{ '--scene-color': scene.color, '--scene-ink': scene.ink, '--progress': `${elapsed / 240}%` }}><span className="player-brand">✳ AibitSpace</span><div className="player-scene"><span>{scene.kicker}</span><p key={sceneIndex}>{scene.lines[0]}<br /><em>{scene.lines[1]}</em></p><i aria-hidden="true" style={{ animationPlayState: playing ? 'running' : 'paused' }}>{scene.symbol}</i></div><div className="player-bottom"><button onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pause reel' : 'Play reel'}>{playing ? 'Pause Ⅱ' : 'Play ▶'}</button><span>{`00:${String(Math.floor(elapsed / 1000)).padStart(2, '0')} / 00:24`}</span><span>AIBITSPACE / IN MOTION</span></div><div className="player-progress"><i /></div></div>
  </dialog>;
}
