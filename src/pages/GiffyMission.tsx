import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, Compass, FlaskConical, Maximize2, Moon, Printer, Rocket, Sparkles, Trophy, X } from 'lucide-react';
import GiffyExplore, { isMissionId, type MissionId } from './GiffyExplore';
import MoonwalkerEmbed from '../components/MoonwalkerEmbed';
import './giffy-mission.css';

const BASE = '/lms/book/b1';
const art = (name: string) => `${import.meta.env.BASE_URL}assets/book1/illustrations/${name}.webp`;
const image = (n: number) => `${import.meta.env.BASE_URL}assets/book1/story/spread-${n + 1}.webp`;
const steps = [
  { id: 'story', name: 'Read', icon: BookOpen, label: 'Read the story' },
  { id: 'explore', name: 'Explore', icon: Compass, label: 'Explore Real Landers' },
  { id: 'challenge', name: 'Fly', icon: Rocket, label: 'Pilot Moonwalker' },
  { id: 'tasks', name: 'Build & test', icon: FlaskConical, label: 'Build and test a paper-cup lander' },
  { id: 'reflection', name: 'Reflect', icon: Trophy, label: 'Mission debrief' },
] as const;
const stages = ['story','explore','challenge','tasks','reflection'] as const;
type Stage = typeof stages[number];
type Flight = { speed: number; success: boolean };
type Design = 'narrow'|'wide';
type Save = { page: number; read: boolean; discoveries: MissionId[]; timelineFinished:boolean; flights: Flight[]; trials: Design[]; reflection: string; nextTry: string; badge: boolean };
const KEY = 'mellow-giffy-playground-v1';
const blank: Save = { page:0, read:false, discoveries:[], timelineFinished:false, flights:[], trials:[], reflection:'', nextTry:'', badge:false };
function load(): Save {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || typeof o !== 'object') return blank;
    return { ...blank,
      page: Number.isInteger(o.page) && o.page >= 0 && o.page < 5 ? o.page : 0,
      read: o.read === true, timelineFinished:o.timelineFinished===true,
      discoveries: Array.isArray(o.researchedMissions) ? [...new Set<MissionId>(o.researchedMissions.filter(isMissionId))] : [],
      flights: Array.isArray(o.flights) ? o.flights.filter((f: Flight) => f && Number.isFinite(f.speed) && typeof f.success === 'boolean').slice(-3) : [],
      trials: Array.isArray(o.dropTrials) ? o.dropTrials.filter((t: Design) => t === 'narrow' || t === 'wide').slice(-6) : [],
      reflection: typeof o.reflection === 'string' ? o.reflection.slice(0,650) : '',
      nextTry: typeof o.nextTry === 'string' ? o.nextTry.slice(0,280) : '', badge: o.badge === true,
    };
  } catch { return blank; }
}
const designs = {
  narrow: { name: 'Narrow stance', outcome: 'Tipped over' },
  wide: { name: 'Wide stance', outcome: 'Stayed upright' },
};
function Lander({ tipped=false, narrow=false, className='' }: { tipped?: boolean; narrow?: boolean; className?: string }) {
  return <img className={'gm-book-lander '+className} src={art(tipped?'task4-tipped':narrow?'task4-narrow':'task4-upright')} alt="" decoding="async" />;
}
function FlightMath(){
  return <details className="gm-flight-math">
    <summary>Need help reading the speed? Try a quick example.</summary>
    <div className="gm-math-inner">
      <p>Watch <strong>Speed</strong> on the screen. If it’s over <strong>2.0 m/s</strong>, hold <strong>Brake</strong> to slow down.</p>
      <figure className="gm-speed-figure">
        <figcaption><strong>Example:</strong> The lander is moving at 3.5 m/s.</figcaption>
        <div className="gm-speed-bar" aria-hidden="true"><span>2.0 safe limit</span><span>1.5 extra</span></div>
        <div className="gm-equation"><strong>3.5 − 2.0 = 1.5 m/s</strong><span>Current speed − safe limit = how much to slow down.</span></div>
      </figure>
    </div>
  </details>;
}
export default function GiffyMission() {
  const {stage: raw} = useParams();
  const stage = (stages.includes(raw as Stage) ? raw : raw === 'tutorial' ? 'tasks' : raw === 'wonder' ? 'challenge' : 'story') as Stage;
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
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({...save,dropTrials:save.trials,researchedMissions:save.discoveries}));}catch{setStorage(false);}},[save]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  const land=useCallback((speed:number,success:boolean)=>{set(s=>({...s,flights:[...s.flights,{speed,success}].slice(-3)}));},[]);
  const done=[save.read,save.timelineFinished,save.flights.length>0,new Set(save.trials).size===2,save.badge];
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
        <img className="gm-hero-bg" src={art("moon-banner")} alt="" fetchPriority="high" />
        <div className="gm-hero-copy"><span className="gm-tag"><Moon size={15}/> BOOK 01 · FREE PLAYGROUND</span>
          <h1 id="gm-title">Giffy’s<br/><span>Moon Mission</span></h1>
          <p>Can you help Giffy land safely? Read the adventure, discover real Moon landers, then fly and build with Giffy.</p>
          <div className="gm-progress"><span>{nDone} of {steps.length} mission steps complete</span><progress value={nDone} max={steps.length} aria-label="Mission progress" /></div>
        </div>
        <div className="gm-hero-art" aria-hidden="true"><img className="gm-mascot" src={art("giffy-welcome")} alt="" fetchPriority="high" /></div>
      </section>
      <nav className="gm-path" aria-label="Moon mission steps">{steps.map((item,i)=><Link key={item.id} to={go(item.id)} aria-current={stage===item.id?'step':undefined} aria-label={`Step ${i+1}: ${item.name}${done[i]?', complete':''}`}><span className="gm-path-icon">{done[i]?<Check size={20}/>:<item.icon size={20}/>}</span><span><small>STEP 0{i+1}</small>{item.name}</span></Link>)}</nav>
      <section id="mission-activity" className="gm-panel" aria-labelledby="gm-step-title">
        <div className="gm-title-row"><span className="gm-kicker">MISSION STEP 0{idx+1} / 0{steps.length}</span><h2 id="gm-step-title">{steps[idx].label}</h2></div>
        {stage==='story'&&<><p className="gm-lead">Explore all five original story spreads. Open the larger view if you’re reading on a phone.</p>
          <div className="gm-reader" tabIndex={0} aria-label="Illustrated story reader" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}}>
            <div className={`gm-page ${flip?'gm-fold gm-'+turn:''}`} key={save.page}><img src={image(save.page)} alt={`Original illustrated Giffy story spread ${save.page+1} of 5`} width="2048" height="1280" fetchPriority="high"/></div>
            <div className="gm-reader-tools"><button className="gm-btn soft" type="button" onClick={()=>move(-1)} disabled={save.page===0}><ChevronLeft size={18}/> Previous</button><span aria-live="polite">Spread {save.page+1} / 5</span><button className="gm-btn soft" type="button" onClick={()=>move(1)} disabled={save.page===4}>Next spread <ChevronRight size={18}/></button></div>
          </div>
          <div className="gm-tools"><button className="gm-btn soft" onClick={()=>zoom.current?.showModal()}><Maximize2 size={17}/> Enlarge page</button><label className="gm-toggle"><input type="checkbox" checked={flip} onChange={e=>setFlip(e.target.checked)}/> Paper-turn effect</label></div>
          <dialog className="gm-zoom" ref={zoom} aria-label="Enlarged story spread"><div><button className="gm-btn soft" onClick={()=>zoom.current?.close()}><X size={18}/> Close large view</button><span>Scroll across to read both pages.</span></div><img src={image(save.page)} alt={`Enlarged illustrated Giffy story spread ${save.page+1}`}/></dialog>
          <div className="gm-action"><p>{save.page===4?'Finished the story? Discover the real missions that reached the Moon.':'Turn to the final spread to mark the reading step complete.'}</p>{save.page===4?<Link className="gm-btn solid" to={go('explore')} onClick={()=>set(s=>({...s,read:true}))}>Story read · Explore landers <ArrowRight size={17}/></Link>:<Link className="gm-btn soft" to={go('explore')}>Go straight to Explore <ArrowRight size={17}/></Link>}</div>
        </>}
        {stage==='explore'&&<>
          <GiffyExplore collected={save.discoveries} onFinish={()=>set(s=>({...s,timelineFinished:true}))} onDiscover={id=>set(s=>s.discoveries.includes(id)?s:{...s,discoveries:[...s.discoveries,id]})}/>
          <div className="gm-action"><p>Ready to try a landing of your own?</p><Link className="gm-btn solid" to={go('challenge')}>Fly Moonwalker <ArrowRight size={17}/></Link></div>
        </>}
        {stage==='challenge'&&<><p className="gm-lead">Land on the glowing pad at <strong>2.0 m/s or slower</strong>. Watch the speed gauge and decide when to brake as you fly.</p><FlightMath/><MoonwalkerEmbed onLanding={land}/>
          <div className="gm-log"><h3><ClipboardList size={20}/> Flight log</h3><p role="status">{latest?`Latest: ${latest.speed.toFixed(1)} m/s. ${latest.success?'Soft landing!':'Try braking earlier or lining up with the pad.'}`:'Your first flight will appear here.'}</p>{save.flights.length>1&&<ol>{save.flights.map((f,i)=><li key={i}>{f.speed.toFixed(1)} m/s · {f.success?'Soft landing':'Retry'}</li>)}</ol>}</div>
          <div className="gm-action"><p>You don’t need a perfect landing to move on. Every attempt is evidence.</p><Link className="gm-btn solid" to={go('tasks')}>Open the design lab <ArrowRight size={17}/></Link></div></>}
        {stage==='tasks'&&<>
          <div className="gm-task-intro"><div><span className="gm-task-label">FROM BOOK 1 · TASK 4: CUSHION THE CRASH</span><p className="gm-lead">Giffy made a lander with a paper cup, straw legs, soft padding and footpads. Keep the drop height at <strong>20 cm</strong> and change just one thing: how far apart the feet sit.</p></div><img src={art("giffy-builder")} alt="" loading="lazy" /></div>
          <details className="gm-book-reference"><summary>See the original illustration from the book</summary><figure><img src={art("task4-original")} alt="The printed activity: drop a paper-cup lander from 20 centimetres and observe whether it lands upright or tips." loading="lazy" /><figcaption>Giffy’s Moon Adventure · Task 4: Cushion the Crash</figcaption></figure><ol className="gm-build-notes"><li>Make a capsule from a paper cup. Tape on straw legs and add cotton or tissue underneath.</li><li>Give the legs footpads. Drop the model from 20 cm onto a clear, flat surface.</li><li>Change the stance, keep the height and padding the same, and compare what happens.</li></ol></details>
          <div className="gm-designs">{(Object.keys(designs) as Design[]).map(d=><button className="gm-design" key={d} aria-pressed={choice===d} onClick={()=>{setChoice(d);result(null);}} disabled={testing}><Lander narrow={d==='narrow'}/><span className={'gm-stance '+d} aria-hidden="true"/><strong>{designs[d].name}</strong><span>{save.trials.includes(d)?designs[d].outcome:'Not tested yet'}</span></button>)}</div>
          <div className={`gm-drop ${testing?'is-testing':outcome==='narrow'?'is-tipped':outcome==='wide'?'is-stable':''}`} aria-hidden="true"><span>TRAINING DROP · 20 CM</span><div className="gm-drop-platform"/><div className="gm-drop-ship"><Lander narrow={choice==='narrow'} tipped={outcome==='narrow'}/></div></div>
          <div className="gm-tools"><button className="gm-btn solid" onClick={test} disabled={testing}>{testing?'Testing…':`Test ${designs[choice].name.toLowerCase()}`}</button><span>{new Set(save.trials).size} / 2 designs tested</span></div>
          <p role="status" className="gm-feedback">{outcome?`${designs[outcome].name}: ${designs[outcome].outcome.toLowerCase()}. ${outcome==='narrow'?'Try spreading the feet farther apart.':'A wider base helped this lander stay balanced.'}`:'Pick a stance and watch what happens. This is a simulation; your real model may behave differently.'}</p>
          <div className="gm-action"><p>Use both results in your mission report.</p><Link className="gm-btn solid" to={go('reflection')}>Write the report <ArrowRight size={17}/></Link></div></>}
        {stage==='reflection'&&<>
          <p className="gm-lead gm-debrief-intro">A debrief is a short report you write after a mission. Check your flight readings, then tell Mission Control what you noticed and what you’ll try next.</p>
          <div className="gm-debrief">
            <header className="gm-debrief-head">
              <div><span className="gm-debrief-id">MISSION CONTROL / LOG 01</span><h3>Moonwalker Flight Report</h3></div>
              <span className="gm-debrief-stamp">TRAINING FLIGHT</span>
            </header>
            <section className="gm-debrief-section">
              <h4><span>01</span> Mission goal</h4>
              <p>Land on the glowing pad at <strong>2.0 m/s or slower</strong>, without sliding sideways.</p>
            </section>
            <section className="gm-debrief-section">
              <h4><span>02</span> Flight readings</h4>
              <dl className="gm-debrief-readings">
                <div><dt>Touchdown speed</dt><dd>{latest?`${latest.speed.toFixed(2)} m/s`:'Not recorded'}</dd></div>
                <div><dt>Landing result</dt><dd>{latest?(latest.success?'Soft landing':'Try again'):'No flight yet'}</dd></div>
                <div><dt>Drop test · 20 cm</dt><dd>{save.trials.length===2?'Narrow tipped; wide stood':save.trials[0]==='narrow'?'Narrow tipped':save.trials[0]==='wide'?'Wide stood':'Not run yet'}</dd></div>
              </dl>
              <p className="gm-debrief-link">{latest?'Readings from your latest Moonwalker landing.':<>No numbers yet? <Link to={go('challenge')}>Fly Moonwalker</Link> to record a landing.</>}</p>
            </section>
            <section className="gm-debrief-section gm-debrief-entry">
              <h4><span>03</span><label htmlFor="gm-report">What happened?</label></h4>
              <p id="gm-report-tip">Use one clue from your flight or drop test.</p>
              <textarea id="gm-report" aria-describedby="gm-report-tip" maxLength={650} rows={3} value={save.reflection} onChange={e=>{setError('');set(s=>({...s,reflection:e.target.value,badge:false}));}} placeholder="I noticed that…"/>
              <p className="gm-report-print">{save.reflection || 'Not recorded'}</p>
            </section>
            <section className="gm-debrief-section gm-debrief-entry">
              <h4><span>04</span><label htmlFor="gm-next">What will you try next?</label></h4>
              <p id="gm-next-tip">Pick one thing to change on your next attempt.</p>
              <textarea id="gm-next" aria-describedby="gm-next-tip" maxLength={280} rows={2} value={save.nextTry} onChange={e=>{setError('');set(s=>({...s,nextTry:e.target.value,badge:false}));}} placeholder="Next time I’ll…"/>
              <p className="gm-report-print">{save.nextTry || 'Not recorded'}</p>
            </section>
            <div className="gm-debrief-controls">
              {!save.badge&&<button className="gm-btn solid" onClick={()=>{if(!save.reflection.trim()||!save.nextTry.trim()){setError('Add one observation and one thing you’ll try next.');return;}set(s=>({...s,badge:true}));}}>Save flight report <Check size={18}/></button>}
              {save.badge&&<button className="gm-btn soft" onClick={()=>window.print()}><Printer size={17}/> Print flight report</button>}
              {error&&<p role="alert" className="gm-feedback">{error}</p>}
            </div>
          </div>
          {save.badge&&<div className="gm-badge gm-report-badge" role="status"><Trophy size={34}/><div><strong>{nDone===steps.length?'Moon Mission badge earned!':'Flight report saved!'}</strong><p>{nDone===steps.length?'You read, explored, flew, tested and reflected.':'Finish the remaining steps to earn the full mission badge.'} {storage?'Saved on this device.':''}</p></div></div>}
          <div className="gm-action"><p>Flight reports help the next crew plan a better mission.</p><Link className="gm-btn soft" to={go('story')}>Return to the story <BookOpen size={17}/></Link></div></>}
      </section>
      <aside className="gm-help"><CircleHelp size={21}/><div><strong>For grown-ups and curious learners</strong><p>No account required. Progress stays on this browser. The extended workbook and project guides are optional.</p></div><Link className="gm-btn soft" to="/lms/book/b1/guides/story">Open workbook & guides <ArrowRight size={16}/></Link></aside>
      <footer className="gm-footer"><Sparkles size={16}/> Mellow Learners · Book 1 · Giffy’s Moon Adventure</footer>
    </main>
  </div>;
}
