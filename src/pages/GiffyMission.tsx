import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, FlaskConical, Gauge, Maximize2, Moon, Rocket, Sparkles, Trophy, X } from 'lucide-react';
import MoonwalkerEmbed from '../components/MoonwalkerEmbed';
import './giffy-mission.css';

const BASE = '/lms/book/b1';
const image = (n: number) => `${import.meta.env.BASE_URL}assets/book1/story/spread-${n + 1}.webp`;
const steps = [
  { id: 'story', name: 'Read', icon: BookOpen, label: 'Read the story' },
  { id: 'wonder', name: 'Decide', icon: Gauge, label: 'Make the landing call' },
  { id: 'challenge', name: 'Fly', icon: Rocket, label: 'Pilot Moonwalker' },
  { id: 'tasks', name: 'Build & test', icon: FlaskConical, label: 'Test a lander design' },
  { id: 'reflection', name: 'Reflect', icon: Trophy, label: 'Write your flight report' },
] as const;
const stages = ['story','wonder','challenge','tasks','reflection'] as const;
type Stage = typeof stages[number];
type Flight = { speed: number; success: boolean };
type Design = 'narrow'|'wide';
type Save = { page: number; read: boolean; decision: 'go'|'no-go'|null; flights: Flight[]; trials: Design[]; reflection: string; badge: boolean };
const KEY = 'mellow-giffy-playground-v1';
const blank: Save = { page:0, read:false, decision:null, flights:[], trials:[], reflection:'', badge:false };
function load(): Save {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || typeof o !== 'object') return blank;
    return { ...blank,
      page: Number.isInteger(o.page) && o.page >= 0 && o.page < 5 ? o.page : 0,
      read: o.read === true, decision: ['go','no-go'].includes(o.decision) ? o.decision : null,
      flights: Array.isArray(o.flights) ? o.flights.filter((f: Flight) => f && Number.isFinite(f.speed) && typeof f.success === 'boolean').slice(-3) : [],
      trials: Array.isArray(o.trials) ? o.trials.filter((t: Design) => t === 'narrow' || t === 'wide').slice(-6) : [],
      reflection: typeof o.reflection === 'string' ? o.reflection.slice(0,650) : '', badge: o.badge === true,
    };
  } catch { return blank; }
}
const designs = { narrow: { name:'Narrow legs', width:34, outcome:'Tipped on the slope' }, wide:{name:'Wide legs',width:59,outcome:'Stayed upright'} };
function Lander({design}: {design:Design}) {
  const w=designs[design].width;
  return <svg viewBox="0 0 180 130" aria-hidden="true" className="gm-lander">
    <ellipse cx="90" cy="116" rx="66" ry="8" fill="#c1afd9" opacity=".31"/>
    <path d={`M68 79 L${90-w} 110 M112 79 L${90+w} 110 M${83-w} 111 h15 M${83+w} 111 h15`} stroke="#47336c" strokeWidth="6" strokeLinecap="round"/>
    <rect x="52" y="40" width="76" height="47" rx="14" fill="#e4c8ff" stroke="#47336c" strokeWidth="4"/>
    <rect x="65" y="49" width="50" height="22" rx="8" fill="#7495fc" stroke="#47336c" strokeWidth="3"/>
    <path d="M76 87h28l-5 11H81z" fill="#ffbd69" stroke="#47336c" strokeWidth="3"/>
    <path d="M90 40V27" stroke="#47336c" strokeWidth="4"/><circle cx="90" cy="22" r="5" fill="#ffbe6a"/>
  </svg>;
}
export default function GiffyMission() {
  const {stage: raw} = useParams();
  const stage = (stages.includes(raw as Stage) ? raw : raw === 'tutorial' ? 'tasks' : 'story') as Stage;
  const idx = stages.indexOf(stage);
  const [save,set] = useState(load);
  const [flip,setFlip] = useState(false);
  const [turn,setTurn] = useState('next');
  const [choice,setChoice] = useState<Design>('narrow');
  const [testing,run] = useState(false);
  const [outcome,result] = useState<Design|null>(null);
  const [storage,setStorage] = useState(true);
  const [error,setError] = useState('');
  const timer=useRef<number|undefined>(undefined);
  const zoom=useRef<HTMLDialogElement>(null);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(save));}catch{setStorage(false);}},[save]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  const land=useCallback((speed:number,success:boolean)=>{set(s=>({...s,flights:[...s.flights,{speed,success}].slice(-3)}));},[]);
  const done=[save.read,save.decision==='no-go',save.flights.length>0,new Set(save.trials).size===2,save.badge];
  const nDone=done.filter(Boolean).length;
  const move=(dir:number)=>{setTurn(dir>0?'next':'prev');set(s=>({...s,page:Math.min(4,Math.max(0,s.page+dir))}));};
  const test=()=>{run(true);result(null);timer.current=window.setTimeout(()=>{set(s=>({...s,trials:[...new Set([...s.trials,choice])]}));result(choice);run(false);},650);};
  const go=(id:Stage)=>`${BASE}/${id}`;
  const latest=save.flights.at(-1);
  return <div className="gm">
    <a className="gm-skip" href={`#${go(stage)}#mission-activity`}>Skip to activity</a>
    <header className="gm-top"><div className="gm-shell gm-top-inner">
      <Link className="gm-back" to="/"><ArrowLeft size={17}/> Mellow Learners</Link>
      <span className="gm-saved"><span/> {storage?'Progress saved on this device':'This browser isn’t saving progress'}</span>
    </div></header>
    <main className="gm-shell gm-main">
      <section className="gm-hero" aria-labelledby="gm-title">
        <div className="gm-stars" aria-hidden="true"/><div className="gm-orbit" aria-hidden="true"/><div className="gm-planet" aria-hidden="true"/>
        <div className="gm-hero-copy"><span className="gm-tag"><Moon size={15}/> BOOK 01 · FREE PLAYGROUND</span>
          <h1 id="gm-title">Giffy’s<br/><span>Moon Mission</span></h1>
          <p>Can you help Giffy land safely? Read the adventure, make the call, then take the controls.</p>
          <div className="gm-progress"><span>{nDone} of 5 mission steps complete</span><progress value={nDone} max={5} aria-label="Mission progress" /></div>
        </div>
        <div className="gm-hero-art" aria-hidden="true"><Lander design="wide"/><span>MOON BASE · 01</span></div>
      </section>
      <nav className="gm-path" aria-label="Moon mission steps">{steps.map((item,i)=><Link key={item.id} to={go(item.id)} aria-current={stage===item.id?'step':undefined} aria-label={`Step ${i+1}: ${item.name}${done[i]?', complete':''}`}><span className="gm-path-icon">{done[i]?<Check size={20}/>:<item.icon size={20}/>}</span><span><small>STEP 0{i+1}</small>{item.name}</span></Link>)}</nav>
      <section id="mission-activity" className="gm-panel" aria-labelledby="gm-step-title">
        <div className="gm-title-row"><span className="gm-kicker">MISSION STEP 0{idx+1} / 05</span><h2 id="gm-step-title">{steps[idx].label}</h2></div>
        {stage==='story'&&<><p className="gm-lead">Explore all five original story spreads. Open the larger view if you’re reading on a phone.</p>
          <div className="gm-reader" tabIndex={0} aria-label="Illustrated story reader" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}}>
            <div className={`gm-page ${flip?'gm-fold gm-'+turn:''}`} key={save.page}><img src={image(save.page)} alt={`Original illustrated Giffy story spread ${save.page+1} of 5`} width="2048" height="1280" fetchPriority="high"/></div>
            <div className="gm-reader-tools"><button className="gm-btn soft" type="button" onClick={()=>move(-1)} disabled={save.page===0}><ChevronLeft size={18}/> Previous</button><span aria-live="polite">Spread {save.page+1} / 5</span><button className="gm-btn soft" type="button" onClick={()=>move(1)} disabled={save.page===4}>Next spread <ChevronRight size={18}/></button></div>
          </div>
          <div className="gm-tools"><button className="gm-btn soft" onClick={()=>zoom.current?.showModal()}><Maximize2 size={17}/> Enlarge page</button><label className="gm-toggle"><input type="checkbox" checked={flip} onChange={e=>setFlip(e.target.checked)}/> Paper-turn effect</label></div>
          <dialog className="gm-zoom" ref={zoom} aria-label="Enlarged story spread"><div><button className="gm-btn soft" onClick={()=>zoom.current?.close()}><X size={18}/> Close large view</button><span>Scroll across to read both pages.</span></div><img src={image(save.page)} alt={`Enlarged illustrated Giffy story spread ${save.page+1}`}/></dialog>
          <div className="gm-action"><p>{save.page===4?'Finished the story? Mission Control needs your decision.':'Turn to the final spread to mark the reading step complete.'}</p>{save.page===4?<Link className="gm-btn solid" to={go('wonder')} onClick={()=>set(s=>({...s,read:true}))}>Story read · Make the call <ArrowRight size={17}/></Link>:<Link className="gm-btn soft" to={go('wonder')}>Skip to decision <ArrowRight size={17}/></Link>}</div>
        </>}
        {stage==='wonder'&&<><p className="gm-lead">Mission Control sees a lander lowering toward the pad at <strong>3.5 m/s</strong>. In this training game, the safe touchdown speed is <strong>2.0 m/s or less</strong>.</p><div className="gm-call-card"><div><strong>3.5</strong><span>m/s · approaching speed</span></div><div><strong>2.0</strong><span>m/s · training limit</span></div></div>
          <div className="gm-tools"><button className="gm-btn soft" aria-pressed={save.decision==='go'} onClick={()=>set(s=>({...s,decision:'go'}))}>GO · Keep descending</button><button className="gm-btn soft" aria-pressed={save.decision==='no-go'} onClick={()=>set(s=>({...s,decision:'no-go'}))}>NO-GO · Brake first</button></div>
          <p className={`gm-feedback ${save.decision==='no-go'?'good':''}`} role="status">{save.decision==='no-go'?'Good call. 3.5 is higher than 2.0. Brake before touching down.':save.decision==='go'?'Not safe yet. Compare 3.5 with the 2.0 m/s limit, then try again.':'Use the two numbers to make your call.'}</p>
          <div className="gm-action"><p>Next, try the decision in the simulator.</p><Link className="gm-btn solid" to={go('challenge')}>Fly Moonwalker <ArrowRight size={17}/></Link></div></>}
        {stage==='challenge'&&<><p className="gm-lead">Aim for the glowing pad and brake before touchdown. Keyboard and touch controls are built in.</p><MoonwalkerEmbed onLanding={land}/>
          <div className="gm-log"><h3><ClipboardList size={20}/> Flight log</h3><p role="status">{latest?`Latest: ${latest.speed.toFixed(1)} m/s. ${latest.success?'Soft landing!':'Try braking earlier or lining up with the pad.'}`:'Your first flight will appear here.'}</p>{save.flights.length>1&&<ol>{save.flights.map((f,i)=><li key={i}>{f.speed.toFixed(1)} m/s · {f.success?'Soft landing':'Retry'}</li>)}</ol>}</div>
          <div className="gm-action"><p>You don’t need a perfect landing to move on. Every attempt is evidence.</p><Link className="gm-btn solid" to={go('tasks')}>Open the design lab <ArrowRight size={17}/></Link></div></>}
        {stage==='tasks'&&<><p className="gm-lead">Change just one thing: the distance between the legs. Compare both landers on the same training slope. This is a simplified stability demo, not real lunar engineering data.</p><div className="gm-designs">{(Object.keys(designs) as Design[]).map(d=><button className="gm-design" key={d} aria-pressed={choice===d} onClick={()=>{setChoice(d);result(null);}} disabled={testing}><Lander design={d}/><strong>{designs[d].name}</strong><span>{save.trials.includes(d)?designs[d].outcome:'Not tested yet'}</span></button>)}</div>
          <div className={`gm-drop ${testing?'is-testing':outcome==='narrow'?'is-tipped':outcome==='wide'?'is-stable':''}`} aria-hidden="true"><span>SAME TRAINING SLOPE</span><div className="gm-drop-platform"/><div className="gm-drop-ship"><Lander design={choice}/></div></div>
          <div className="gm-tools"><button className="gm-btn solid" onClick={test} disabled={testing}>{testing?'Testing…':`Test ${designs[choice].name.toLowerCase()}`}</button><span>{new Set(save.trials).size} / 2 designs tested</span></div>
          <p role="status" className="gm-feedback">{outcome?`${designs[outcome].name}: ${designs[outcome].outcome.toLowerCase()}. ${outcome==='narrow'?'Try a wider stance on the same slope.':'A wider stance helps the lander stay balanced on this slope.'}`:'Pick a design, run a test, then change the leg width.'}</p>
          <div className="gm-action"><p>Use both results in your mission report.</p><Link className="gm-btn solid" to={go('reflection')}>Write the report <ArrowRight size={17}/></Link></div></>}
        {stage==='reflection'&&<><p className="gm-lead">What did you change, what happened, and what would you try next? Use one result from the flight log or design lab.</p>
          <div className="gm-feedback">{latest?`Latest flight: ${latest.speed.toFixed(1)} m/s · ${latest.success?'Soft landing':'Retry'}. `:''}{new Set(save.trials).size===2?'Design lab: narrow legs tipped; wide legs stayed upright.':'Your results stay in this browser.'}</div>
          <label className="gm-label" htmlFor="gm-report">My mission report</label>
          <textarea id="gm-report" maxLength={650} rows={5} value={save.reflection} onChange={e=>{setError('');set(s=>({...s,reflection:e.target.value,badge:false}));}} placeholder="I changed… I noticed… Next time I would…"/>
          <p className="gm-count">{save.reflection.length} / 650</p>
          {!save.badge&&<button className="gm-btn solid" onClick={()=>{if(save.reflection.trim().length<15){setError('Write a short reflection before saving your report.');return;}set(s=>({...s,badge:true}));}}>Save report <Check size={18}/></button>}
          {error&&<p role="alert" className="gm-feedback">{error}</p>}
          {save.badge&&<div className="gm-badge" role="status"><Trophy size={34}/><div><strong>{nDone===5?'Moon Mission badge earned!':'Mission report saved!'}</strong><p>{nDone===5?'You read, made the call, flew, tested and reflected.':'Finish the remaining steps to earn the full mission badge.'} {storage?'Saved on this device.':''}</p></div></div>}
          <div className="gm-action"><p>One change per test gives you better evidence.</p><Link className="gm-btn soft" to={go('story')}>Return to the story <BookOpen size={17}/></Link></div></>}
      </section>
      <aside className="gm-help"><CircleHelp size={21}/><div><strong>For grown-ups and curious learners</strong><p>No account required. Progress stays on this browser. The extended workbook and project guides are optional.</p></div><Link className="gm-btn soft" to="/lms/book/b1/guides/story">Open workbook & guides <ArrowRight size={16}/></Link></aside>
      <footer className="gm-footer"><Sparkles size={16}/> Mellow Learners · Book 1 · Giffy’s Moon Adventure</footer>
    </main>
  </div>;
}
