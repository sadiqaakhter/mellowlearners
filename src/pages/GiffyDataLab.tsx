import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, FlaskConical, Microscope, Pencil, Sparkles, X } from 'lucide-react';
import './giffy-data-lab.css';

const prototypes = [
  { id: 'A', mass: 450, legs: 'Narrow', successful: 2, span: 20 },
  { id: 'B', mass: 520, legs: 'Medium', successful: 4, span: 29 },
  { id: 'C', mass: 610, legs: 'Wide', successful: 5, span: 38 },
] as const;
type Prototype = (typeof prototypes)[number];
export const rounds = [
  { id: 1, name: 'The lighter launch', limit: 550, question: 'Which lander fits the 550 g limit and had the most successful test landings?', best: 'B' },
  { id: 2, name: 'The best test record', limit: null, question: 'All three landers fit this time. Which one had the most successful test landings?', best: 'C' },
] as const;
export type RoundId = (typeof rounds)[number]['id'];

function LanderArt({ span }: { span: number }) {
  return <svg viewBox="0 0 100 68" width="100" height="68" aria-hidden="true">
    <ellipse cx="50" cy="59" rx={span + 8} ry="6" fill="#e7daf6"/>
    <path d={`M34 40L${50-span} 57M66 40L${50+span} 57 M${44-span} 57h12 M${44+span} 57h12`} stroke="#654794" strokeWidth="4" strokeLinecap="round"/>
    <path d="M30 45l3-17c1-8 8-14 17-14s16 6 17 14l3 17z" fill="#e9def9" stroke="#654794" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M50 14V7" stroke="#654794" strokeWidth="2.5"/>
    <circle cx="50" cy="6" r="3" fill="#f3b64c"/>
    <circle cx="50" cy="31" r="8" fill="#a9dbed" stroke="#654794" strokeWidth="2.5"/>
    <path d="M27 45h46" stroke="#654794" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
function Detective() {
  const [verdict, setVerdict] = useState<string>();
  return <details className="gdl-bonus gdl-detective">
    <summary><Microscope size={19} aria-hidden="true"/> Optional · AI Detective with Melluna</summary>
    <div className="gdl-bonus-body">
      <p><strong>Sample AI answer:</strong> “A parachute slows a spacecraft by pushing against air. It would slow a spacecraft on the Moon the same way.”</p>
      <p><strong>Melluna’s evidence card:</strong> The Moon has a very thin layer of gas, not enough air to slow a spacecraft with a parachute.</p>
      <a href="https://science.nasa.gov/moon/lunar-atmosphere/" target="_blank" rel="noopener noreferrer">Check the Moon’s atmosphere with NASA ↗</a>
      <fieldset><legend>What’s your verdict?</legend><div className="gdl-verdicts">
        {['Correct','Partly correct','Needs checking'].map(option=><button className="gm-btn soft" key={option} type="button" aria-pressed={verdict===option} onClick={()=>setVerdict(option)}>{option}</button>)}
      </div></fieldset>
      {verdict&&<p role="status" className="gdl-verdict-feedback">{verdict==='Partly correct'?'Case closed! The first sentence works on Earth, but the second doesn’t fit the evidence about the Moon.':verdict==='Needs checking'?'Good instinct. Now use the evidence card: one sentence is right, but does it apply on the Moon?':'Check both sentences. Where would a parachute have enough air to slow a spacecraft?'}</p>}
    </div>
  </details>;
}

export default function GiffyDataLab({ completed, onFinish }: { completed: RoundId[]; onFinish: (id: RoundId) => void }) {
  const [roundIndex, setRound] = useState(completed.includes(1)&&!completed.includes(2)?1:0);
  const [picked, pick] = useState<Prototype>();
  const [checked, check] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const round = rounds[roundIndex];
  const correct = checked && picked?.id === round.best;
  const feedback = !checked || !picked ? '' : correct ?
    round.id===1 ? 'B fits at 520 g and landed successfully in 4 of 5 tests. C did better, but it’s too heavy for this launch.' : 'C landed successfully in all 5 tests. It’s the heaviest, but this rocket can carry it.' :
    round.limit && picked.mass>round.limit ? `${picked.id} is ${picked.mass} g. That’s over the 550 g limit. Compare the two that fit.` :
    `${picked.id} landed successfully ${picked.successful} out of 5 times. Can another lander that fits beat that record?`;

  return <div className="gdl">
    <p className="gm-lead">You’re Giffy’s mission engineer. Compare the book’s three prototypes, then choose which one to send to the Moon.</p>
    <div className="gdl-console">
      <div className="gdl-mission">
        <span className="gdl-eyebrow"><FlaskConical size={16} aria-hidden="true"/> MISSION {round.id} / 2</span>
        <div className="gdl-brief">
          <h3 ref={prompt} tabIndex={-1}>{round.name}</h3>
          <span className="gdl-limit">{round.limit?`Cargo limit: ${round.limit} g`:'All three fit'}</span>
        </div>
        <p>{round.question}</p>
      </div>
      <div className="gdl-board">
        <div className="gdl-data-label"><strong>Prototype test results</strong><span>✓ Landed successfully · × Did not</span></div>
        <div className="gdl-cards" aria-label="Choose a prototype" role="group">
          {prototypes.map(model=><button type="button" className="gdl-card" key={model.id} aria-pressed={picked?.id===model.id} onClick={()=>{pick(model);check(false);}}>
            <span className="gdl-card-top"><strong>Prototype {model.id}</strong><span className="gdl-choice-marker" aria-hidden="true">{picked?.id===model.id&&<Check size={14}/>}</span></span>
            <LanderArt span={model.span}/>
            <span className="gdl-spec"><strong>{model.mass} g</strong><span>{model.legs} legs</span></span>
            <span className="gdl-tests" aria-hidden="true">{Array.from({length:5},(_,i)=>i<model.successful?<span key={i} className="landed"><Check size={14}/></span>:<span key={i}><X size={14}/></span>)}</span>
            <span className="gdl-count">{model.successful} / 5 successful</span>
          </button>)}
        </div>
        <div className="gdl-controls">
          <button className="gm-btn solid" type="button" disabled={!picked} onClick={()=>{check(true);if(picked?.id===round.best)onFinish(round.id);}}>Check my choice</button>
          {correct&&round.id===1&&<button className="gm-btn soft" type="button" onClick={()=>{setRound(1);pick(undefined);check(false);requestAnimationFrame(()=>prompt.current?.focus());}}>Next mission <ArrowRight size={17}/></button>}
          {correct&&round.id===2&&<button className="gm-btn soft" type="button" onClick={()=>{setRound(0);pick(undefined);check(false);requestAnimationFrame(()=>prompt.current?.focus());}}>Replay missions</button>}
          <span className="gdl-progress">{completed.length} / 2 missions solved</span>
        </div>
        <div role="status" aria-live="polite" className={feedback?`gdl-feedback ${correct?'correct':''}`:undefined}>{feedback}</div>
        {completed.length===2&&<p className="gdl-takeaway"><Sparkles size={17} aria-hidden="true"/> <span><strong>The best choice can change.</strong> Mission 1 needed a lighter lander. Mission 2 could use the lander with the best test record. Five tests are evidence, not a guarantee.</span></p>}
      </div>
    </div>
    <div className="gdl-extras">
      <details className="gdl-bonus"><summary><Pencil size={19} aria-hidden="true"/> Bonus · Invent Prototype D</summary><div className="gdl-bonus-body"><p>Sketch a lander in your book. Can you keep it under 550 g and improve on B’s test record? Label one thing you’d change and say how you’d test it.</p></div></details>
      <Detective/>
      <aside className="gdl-offline"><BookOpen size={19} aria-hidden="true"/><p><strong>Build offline · Cushion the Crash</strong><br/>Use Task 4 in your book to build and drop-test a paper-cup lander. If you try it, bring one observation to your Mission Debrief.</p></aside>
    </div>
  </div>;
}
