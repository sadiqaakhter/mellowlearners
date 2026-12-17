import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, Compass, FlaskConical, Maximize2, Microscope, Moon, Printer, Rocket, Sparkles, Trophy, X } from 'lucide-react';
import GiffyDataLab, { type LabSubmission } from './GiffyDataLab';
import GiffyDetective, { type DetectiveSubmission } from './GiffyDetective';
import GiffySubmitFrame from './GiffySubmitFrame';
import GiffyExplore, { isMissionId, type MissionId } from './GiffyExplore';
import MoonwalkerEmbed from '../components/MoonwalkerEmbed';
import './giffy-mission.css';

const BASE = '/lms/book/b1';
const art = (name: string) => `${import.meta.env.BASE_URL}assets/book1/illustrations/${name}.webp`;
const image = (n: number) => `${import.meta.env.BASE_URL}assets/book1/story/spread-${n + 1}.webp`;
const steps = [
  { id: 'story', art: 'read', name: 'Read', icon: BookOpen, label: 'Read the story' },
  { id: 'explore', art: 'explore', name: 'Explore', icon: Compass, label: 'Explore Real Landers' },
  { id: 'challenge', art: 'fly', name: 'Fly', icon: Rocket, label: 'Pilot Moonwalker' },
  { id: 'tasks', art: 'lab', name: 'Mission Data Lab', icon: FlaskConical, label: 'Mission Data Lab: Choose the Best Lander' },
  { id: 'detective', art: 'detective', name: 'AI Detective', icon: Microscope, label: 'AI Detective: Think With AI' },
  { id: 'reflection', art: 'debrief', name: 'Debrief', icon: Trophy, label: 'Mission debrief' },
] as const;
const stages = ['story','explore','challenge','tasks','detective','reflection'] as const;
type Stage = typeof stages[number];
type Flight = { speed: number; success: boolean };
type Save = { page:number; read:boolean; discoveries:MissionId[]; timelineFinished:boolean; exploreSubmitted:boolean; flights:Flight[]; flightSubmitted:Flight|null; lab:LabSubmission|null; detective:DetectiveSubmission|null; physicalTest:string; reflection:string; nextTry:string; badge:boolean };
const KEY = 'mellow-giffy-playground-v1';
const blank: Save = {page:0,read:false,discoveries:[],timelineFinished:false,exploreSubmitted:false,flights:[],flightSubmitted:null,lab:null,detective:null,physicalTest:'',reflection:'',nextTry:'',badge:false};
function isFlight(value:unknown): value is Flight {
  if(!value||typeof value!=='object') return false;
  const f=value as Flight;
  return Number.isFinite(f.speed)&&f.speed>=0&&f.speed<=8&&typeof f.success==='boolean';
}
function getLab(value:unknown): LabSubmission|null {
  if(!value||typeof value!=='object') return null;
  const l=value as LabSubmission;
  return ['A','B','C'].includes(l.prototype)&&typeof l.reason==='string'&&l.reason.trim()?{prototype:l.prototype,reason:l.reason.slice(0,650)}:null;
}
function getDetective(value:unknown): DetectiveSubmission|null {
  if(!value||typeof value!=='object') return null;
  const d=value as DetectiveSubmission;
  if([d.question,d.answer,d.sourceUrl,d.review,d.verdict].some(v=>typeof v!=='string')||!d.review.trim()) return null;
  return {question:d.question.slice(0,240),answer:d.answer.slice(0,1100),sourceUrl:d.sourceUrl.slice(0,2000),review:d.review.slice(0,800),verdict:d.verdict.slice(0,80)};
}
function load(): Save {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || typeof o !== 'object') return blank;
    return { ...blank,
      page: Number.isInteger(o.page) && o.page >= 0 && o.page < 5 ? o.page : 0,
      read: o.read === true, timelineFinished:o.timelineFinished===true,
      discoveries: Array.isArray(o.researchedMissions) ? [...new Set<MissionId>(o.researchedMissions.filter(isMissionId))] : [],
      exploreSubmitted:o.exploreSubmitted===true&&o.timelineFinished===true,
      flights:Array.isArray(o.flights)?o.flights.filter(isFlight).slice(-3):[],
      flightSubmitted:isFlight(o.flightSubmitted)?o.flightSubmitted:null,
      lab:getLab(o.lab), detective:getDetective(o.detective),
      physicalTest: typeof o.physicalTest === 'string' ? o.physicalTest.slice(0,320) : '',
      reflection: typeof o.reflection === 'string' ? o.reflection.slice(0,650) : '',
      nextTry: typeof o.nextTry === 'string' ? o.nextTry.slice(0,280) : '', badge: o.badge === true,
    };
  } catch { return blank; }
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
function StepSubmission({giffyArt,label,ready,submitted,resubmit=false,hint,next,to,onSubmit}:{giffyArt:string;label:string;ready:boolean;submitted:boolean;resubmit?:boolean;hint:string;next:string;to:string;onSubmit:()=>void}){
  return <GiffySubmitFrame art={giffyArt}>
    <p role="status">{resubmit?'You have a new attempt. Submit it to update your report.':submitted?`${label} submitted.`:ready?'Ready to submit and mark this step complete.':hint}</p>
    <div className="gm-submit-buttons"><button type="button" className="gm-btn solid" disabled={!ready||(submitted&&!resubmit)} onClick={onSubmit}>Submit {label} <Check size={17}/></button>
    {submitted&&<Link className="gm-btn soft" to={to}>Next: {next} <ArrowRight size={17}/></Link>}</div>
  </GiffySubmitFrame>;
}
export default function GiffyMission() {
  const {stage: raw} = useParams();
  const stage = (stages.includes(raw as Stage) ? raw : raw === 'tutorial' ? 'tasks' : raw === 'wonder' ? 'challenge' : 'story') as Stage;
  const idx = stages.indexOf(stage);
  const stepArt = `${import.meta.env.BASE_URL}images/giffy-steps/${steps[idx].art}.webp`;
  const [save,set] = useState(load);
  const [flip,setFlip] = useState(false);
  const [turn,setTurn] = useState('next');
  const [storage,setStorage] = useState(true);
  const [error,setError] = useState('');
  const zoom=useRef<HTMLDialogElement>(null);
  const activityHeading=useRef<HTMLHeadingElement>(null);
  const lastStage=useRef(stage);
  useEffect(()=>{
    if(lastStage.current===stage)return;
    lastStage.current=stage;
    activityHeading.current?.focus({preventScroll:true});
    activityHeading.current?.scrollIntoView({block:'start'});
  },[stage]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({...save,researchedMissions:save.discoveries}));}catch{setStorage(false);}},[save]);
  const land=useCallback((speed:number,success:boolean)=>{set(s=>({...s,flights:[...s.flights,{speed,success}].slice(-3)}));},[]);
  const done=[save.read,save.exploreSubmitted,!!save.flightSubmitted,!!save.lab,!!save.detective,save.badge];
  const nDone=done.filter(Boolean).length;
  const move=(dir:number)=>{setTurn(dir>0?'next':'prev');set(s=>({...s,page:Math.min(4,Math.max(0,s.page+dir))}));};
  const go=(id:Stage)=>`${BASE}/${id}`;
  const latest=save.flights.at(-1);
  const reported=save.flightSubmitted;
  return <div className="gm">
    <a className="gm-skip" href="#mission-activity" onClick={e=>{e.preventDefault();activityHeading.current?.focus({preventScroll:true});activityHeading.current?.scrollIntoView({block:'start'});}}>Skip to activity</a>
    <header className="gm-top"><div className="gm-shell gm-top-inner">
      <Link className="gm-back" to="/"><ArrowLeft size={17}/> Mellow Learners</Link>
      <span className="gm-saved"><span/> {storage?'Progress saved on this device':'This browser isn’t saving progress'}</span>
    </div></header>
    <main className="gm-shell gm-main">
      <section className="gm-hero" aria-labelledby="gm-title">
        <img className="gm-hero-bg" src={art("moon-banner")} alt="" fetchPriority="high" />
        <div className="gm-hero-copy"><span className="gm-tag"><Moon size={15}/> BOOK 01 · FREE PLAYGROUND</span>
          <h1 id="gm-title">Giffy’s<br/><span>Moon Mission</span></h1>
          <p>Can you help Giffy land safely? Read the adventure, discover real Moon landers, fly Moonwalker, compare landers and check Melluna’s evidence.</p>
          <div className="gm-progress"><span>{nDone} of {steps.length} mission steps submitted</span><progress value={nDone} max={steps.length} aria-label="Mission progress" /></div>
        </div>
        <div className="gm-hero-art" aria-hidden="true"><img className="gm-mascot" src={art("giffy-welcome")} alt="" fetchPriority="high" /></div>
      </section>
      <nav className="gm-path" aria-label="Moon mission steps">{steps.map((item,i)=><Link key={item.id} to={go(item.id)} aria-current={stage===item.id?'step':undefined} aria-label={`Step ${i+1}: ${item.name}${done[i]?', complete':''}`}><span className="gm-path-icon">{done[i]?<Check size={20}/>:<item.icon size={20}/>}</span><span><small>STEP 0{i+1}</small>{item.name}</span></Link>)}</nav>
      <section id="mission-activity" className="gm-panel" aria-labelledby="gm-step-title">
        <div className="gm-title-row"><span className="gm-kicker">MISSION STEP 0{idx+1} / 0{steps.length}</span><h2 id="gm-step-title" ref={activityHeading} tabIndex={-1}>{steps[idx].label}</h2></div>
        {stage==='story'&&<><p className="gm-lead">Explore all five original story spreads. Open the larger view if you’re reading on a phone.</p>
          <div className="gm-reader" tabIndex={0} aria-label="Illustrated story reader" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}}>
            <div className={`gm-page ${flip?'gm-fold gm-'+turn:''}`} key={save.page}><img src={image(save.page)} alt={`Original illustrated Giffy story spread ${save.page+1} of 5`} width="2048" height="1280" fetchPriority="high"/></div>
            <div className="gm-reader-tools"><button className="gm-btn soft" type="button" onClick={()=>move(-1)} disabled={save.page===0}><ChevronLeft size={18}/> Previous</button><span aria-live="polite">Spread {save.page+1} / 5</span><button className="gm-btn soft" type="button" onClick={()=>move(1)} disabled={save.page===4}>Next spread <ChevronRight size={18}/></button></div>
          </div>
          <div className="gm-tools"><button className="gm-btn soft" onClick={()=>zoom.current?.showModal()}><Maximize2 size={17}/> Enlarge page</button><label className="gm-toggle"><input type="checkbox" checked={flip} onChange={e=>setFlip(e.target.checked)}/> Paper-turn effect</label></div>
          <dialog className="gm-zoom" ref={zoom} aria-label="Enlarged story spread"><div><button className="gm-btn soft" onClick={()=>zoom.current?.close()}><X size={18}/> Close large view</button><span>Scroll across to read both pages.</span></div><img src={image(save.page)} alt={`Enlarged illustrated Giffy story spread ${save.page+1}`}/></dialog>
          <StepSubmission giffyArt={stepArt} label="Reading" ready={save.page===4} submitted={save.read} hint="Read to the last spread to submit this step." next="Explore" to={go('explore')} onSubmit={()=>set(s=>({...s,read:true}))}/>
        </>}
        {stage==='explore'&&<>
          <GiffyExplore collected={save.discoveries} timelineFinished={save.timelineFinished} onFinish={()=>set(s=>({...s,timelineFinished:true}))} onDiscover={id=>set(s=>s.discoveries.includes(id)?s:{...s,discoveries:[...s.discoveries,id]})}/>
          <StepSubmission giffyArt={stepArt} label="Exploration" ready={save.timelineFinished} submitted={save.exploreSubmitted} hint="Find all four missions and finish the timeline to submit." next="Fly" to={go('challenge')} onSubmit={()=>set(s=>({...s,exploreSubmitted:true}))}/>
        </>}
        {stage==='challenge'&&<><p className="gm-lead">Land on the glowing pad at <strong>2.0 m/s or slower</strong>. Watch the speed gauge and decide when to brake as you fly.</p><FlightMath/><MoonwalkerEmbed onLanding={land}/>
          <div className="gm-log"><h3><ClipboardList size={20}/> Flight log</h3><p role="status">{latest?`Latest: ${latest.speed.toFixed(1)} m/s. ${latest.success?'Soft landing!':'Try braking earlier or lining up with the pad.'}`:'Your first flight will appear here.'}</p>{save.flights.length>1&&<ol>{save.flights.map((f,i)=><li key={i}>{f.speed.toFixed(1)} m/s · {f.success?'Soft landing':'Retry'}</li>)}</ol>}</div>
          <StepSubmission giffyArt={stepArt} label="Flight" ready={!!latest} submitted={!!reported} resubmit={!!latest&&!!reported&&(latest.speed!==reported.speed||latest.success!==reported.success)} hint="Finish one flight attempt to submit. It doesn’t have to be a perfect landing." next="Mission Data Lab" to={go('tasks')} onSubmit={()=>{if(latest)set(s=>({...s,flightSubmitted:latest}));}}/></>}
        {stage==='tasks'&&<GiffyDataLab giffyArt={stepArt} submitted={save.lab} onSubmit={lab=>set(s=>({...s,lab}))}/>}
        {stage==='detective'&&<>
          <GiffyDetective giffyArt={stepArt} submitted={save.detective} onSubmit={detective=>set(s=>({...s,detective}))}/>
          {save.detective&&<div className="gm-action"><p>Your AI Detective review has been submitted.</p><Link className="gm-btn soft" to={go('reflection')}>Next: Debrief <ArrowRight size={17}/></Link></div>}
        </>}
        {stage==='reflection'&&<>
          <p className="gm-lead gm-debrief-intro">A debrief is a short report you write after a mission. Check your flight and lab results, then tell Mission Control what you noticed and what you’ll try next.</p>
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
                <div><dt>Touchdown speed</dt><dd>{reported?`${reported.speed.toFixed(2)} m/s`:'Not submitted'}</dd></div>
                <div><dt>Landing result</dt><dd>{reported?(reported.success?'Soft landing':'Learning attempt'):'Not submitted'}</dd></div>
                <div><dt>Mission Data Lab</dt><dd>{save.lab?`Prototype ${save.lab.prototype}`:'Not submitted'}</dd></div>
              </dl>
              <p className="gm-debrief-link">{reported?'Readings from your submitted Moonwalker flight.':<>No submission yet? <Link to={go('challenge')}>Open Flight</Link> to submit an attempt.</>}</p>
            </section>
            <GiffySubmitFrame art={stepArt}>
              <section className="gm-debrief-section gm-debrief-entry">
                <h4><span>03</span><label htmlFor="gm-report">What happened?</label></h4>
                <p id="gm-report-tip">Use one clue from your flight or the Mission Data Lab.</p>
                <textarea id="gm-report" aria-describedby="gm-report-tip" maxLength={650} rows={3} value={save.reflection} onChange={e=>{setError('');set(s=>({...s,reflection:e.target.value,badge:false}));}} placeholder="I noticed that…"/>
                <p className="gm-report-print">{save.reflection || 'Not recorded'}</p>
              </section>
              <section className="gm-debrief-section gm-debrief-entry">
                <h4><span>04</span><label htmlFor="gm-next">What will you try next?</label></h4>
                <p id="gm-next-tip">Pick one thing to change on your next attempt.</p>
                <textarea id="gm-next" aria-describedby="gm-next-tip" maxLength={280} rows={2} value={save.nextTry} onChange={e=>{setError('');set(s=>({...s,nextTry:e.target.value,badge:false}));}} placeholder="Next time I’ll…"/>
                <p className="gm-report-print">{save.nextTry || 'Not recorded'}</p>
              </section>
              <section className="gm-debrief-section gm-debrief-entry">
                <h4><span>05</span><label htmlFor="gm-physical">Paper-cup lander test (optional)</label></h4>
                <p id="gm-physical-tip">If you did Task 4 in the book, note your drop height, what happened, and one change you made.</p>
                <textarea id="gm-physical" aria-describedby="gm-physical-tip" maxLength={320} rows={2} value={save.physicalTest} onChange={e=>{setError('');set(s=>({...s,physicalTest:e.target.value,badge:false}));}} placeholder="My lander…"/>
                <p className="gm-report-print">{save.physicalTest || 'Not recorded'}</p>
              </section>
              <div className="gm-debrief-controls">
                  {!save.badge&&<button className="gm-btn solid" onClick={()=>{if(!save.reflection.trim()||!save.nextTry.trim()){setError('Add one observation and one thing you’ll try next.');return;}set(s=>({...s,badge:true}));}}>Submit Debrief <Check size={18}/></button>}
                  {save.badge&&<button className="gm-btn soft" onClick={()=>window.print()}><Printer size={17}/> Print flight report</button>}
                  {error&&<p role="alert" className="gm-feedback">{error}</p>}
              </div>
            </GiffySubmitFrame>
            <section className="gm-debrief-section gm-progress-report">
              <h4><span>06</span> Book 1 submissions</h4>
              <ul>{steps.map((item,i)=><li key={item.id}><strong>{item.name}</strong>: {done[i]?'Submitted':'Not submitted'}</li>)}</ul>
              {save.lab&&<p><strong>Lander decision:</strong> Prototype {save.lab.prototype}. {save.lab.reason}</p>}
              {save.detective&&<p><strong>AI Detective review:</strong> {save.detective.verdict}. {save.detective.review}{save.detective.sourceUrl&&<> · Source: {save.detective.sourceUrl}</>}</p>}
            </section>
          </div>
          {save.badge&&<div className="gm-badge gm-report-badge" role="status"><Trophy size={34}/><div><strong>{nDone===steps.length?'Moon Mission badge earned!':'Flight report saved!'}</strong><p>{nDone===steps.length?'You submitted all six Book 1 activities.':'Submit the remaining steps to earn the mission badge.'} {storage?'Saved on this device.':''}</p></div></div>}
          <div className="gm-action"><p>Flight reports help the next crew plan a better mission.</p><Link className="gm-btn soft" to={go('story')}>Return to the story <BookOpen size={17}/></Link></div></>}
      </section>
      <aside className="gm-help"><CircleHelp size={21}/><div><strong>For grown-ups and curious learners</strong><p>No account required. Submissions stay in this browser. To share progress with a grown-up or teacher, print the Debrief.</p></div><Link className="gm-btn soft" to="/lms/book/b1/guides/story">Open workbook & guides <ArrowRight size={16}/></Link></aside>
      <footer className="gm-footer"><Sparkles size={16}/> Mellow Learners · Book 1 · Giffy’s Moon Adventure</footer>
    </main>
  </div>;
}
