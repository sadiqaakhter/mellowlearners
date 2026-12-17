import GiffySubmitFrame from './GiffySubmitFrame';
import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Check, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import './giffy-data-lab.css';

const designs = [
  { id:'A', name:'Scout', art:'scout', mass:450, legs:'Narrow', successful:2, description:'A tall, light capsule with slim landing legs.' },
  { id:'B', name:'Courier', art:'courier', mass:520, legs:'Medium', successful:4, description:'An angular cabin with a medium-width stance.' },
  { id:'C', name:'Basecamp', art:'basecamp', mass:610, legs:'Wide', successful:5, description:'A low platform with wide, braced landing legs.' },
] as const;
export type PrototypeId = (typeof designs)[number]['id'];
export type LabSubmission = { prototype: PrototypeId; reason: string };

export default function GiffyDataLab({giffyArt,submitted,onSubmit}:{giffyArt:string;submitted:LabSubmission|null;onSubmit:(value:LabSubmission)=>void}) {
  const [selected, select]=useState<PrototypeId|''>(submitted?.prototype??'');
  const [reason, setReason]=useState(submitted?.reason??'');
  const [error, setError]=useState('');
  const saved=selected===submitted?.prototype && reason.trim()===submitted?.reason;
  const submit=(event:FormEvent)=>{
    event.preventDefault();
    if(!selected||!reason.trim()){setError('Select a prototype and tell Mission Control why you chose it.');return;}
    setError('');
    onSubmit({prototype:selected,reason:reason.trim()});
  };
  return <div className="gdl">
    <p className="gm-lead">You’re Giffy’s mission engineer. Study three prototype landers, pick the one you’d send to the Moon, and make your case to Mission Control.</p>
    <form onSubmit={submit}>
      <fieldset className="gdl-fieldset">
        <legend>Choose one prototype</legend>
        <p className="gdl-test-note">The book’s engineers ran <strong>5 test landings</strong> for each design. Compare how many landed successfully, how wide their legs are, and how much each lander weighs.</p>
        <div className="gdl-cards">{designs.map(d=><label key={d.id} className="gdl-card">
          <span className="gdl-card-top"><span>PROTOTYPE {d.id}</span><input type="radio" name="giffy-prototype" value={d.id} aria-label={`Prototype ${d.id}: ${d.name}`} checked={selected===d.id} onChange={()=>{select(d.id);setError('');}}/></span>
          <img src={`${import.meta.env.BASE_URL}assets/book1/landers/${d.art}.svg`} alt="" width={360} height={240} />
          <strong className="gdl-name">{d.name}</strong>
          <span className="gdl-description">{d.description}</span>
          <span className="gdl-spec"><span><small>Mass</small><strong>{d.mass} g</strong></span><span><small>Leg width</small><strong>{d.legs}</strong></span></span>
          <span className="gdl-test-record"><strong>{d.successful} of 5 landed</strong><span className="gdl-marks" aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} className={i<d.successful?'landed':''}>{i<d.successful?'✓':'×'}</span>)}</span></span>
        </label>)}</div>
      </fieldset>
      <GiffySubmitFrame art={giffyArt}>
        <div className="gdl-editor">
          <h3 className="gm-submit-heading"><label htmlFor="gdl-reason">Why did you choose this lander?</label></h3>
          <p id="gdl-reason-help">Use a number from the test data and say what mattered to you: carrying less mass, landing successfully, or balancing both. There’s no single right choice if you can explain it with evidence.</p>
          <textarea id="gdl-reason" aria-describedby="gdl-reason-help" rows={4} maxLength={650} value={reason} onChange={e=>{setReason(e.target.value);setError('');}} placeholder="I chose Prototype… because…"/>
          {error&&<p role="alert" className="gm-feedback">{error}</p>}
          <div className="gm-submit-buttons">
            <button className="gm-btn solid" type="submit">Submit Mission Data Lab <Check size={17}/></button>
            {saved&&<Link to="/lms/book/b1/detective" className="gm-btn soft">Next: AI Detective <ArrowRight size={16}/></Link>}
          </div>
          {saved&&<span className="gdl-saved" role="status">Choice and reason submitted.</span>}
          {submitted&&!saved&&<span className="gdl-saved" role="status">Submit again to save your changes.</span>}
        </div>
      </GiffySubmitFrame>
    </form>
    <div className="gdl-extras">
      <details className="gdl-note"><summary><Pencil size={18} aria-hidden="true"/> Bonus: sketch Prototype D</summary><p>In your book, draw a design that keeps one lander’s strength and improves one weakness. What would you test first?</p></details>
      <aside className="gdl-note"><BookOpen size={18} aria-hidden="true"/><p><strong>Build offline: Cushion the Crash</strong><br/>Use Task 4 in your book to build and test a paper-cup lander. Add what happened to your Mission Debrief.</p></aside>
    </div>
  </div>;
}
