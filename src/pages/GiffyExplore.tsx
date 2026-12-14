import { useState, type DragEvent } from 'react';
import { Camera, Check, RotateCw, Sparkles } from 'lucide-react';

const folder = `${import.meta.env.BASE_URL}assets/book1/explore/`;
const missions = [
  { id:'apollo', name:'Apollo', year:'1969', title:'Apollo 11 · Eagle', note:'The first humans landed on the Moon.', imageLabel:'NASA photo from lunar orbit', alt:'The gold and black Apollo 11 lunar module, Eagle, seen from another spacecraft.', source:'https://science.nasa.gov/resource/the-eagle-prepares-to-land/', credit:'NASA' },
  { id:'change', name:'Chang’e', year:'2019', title:'Chang’e 4 · Yutu-2', note:'Yutu-2 explored the far side after the first soft landing there.', imageLabel:'Rover on the Moon', alt:'The wheeled Yutu-2 rover on the Moon, with its solar panels and camera mast visible.', source:'https://commons.wikimedia.org/wiki/File:Yutu-2.jpg', credit:'CNSA via IAU (cropped)', license:'https://creativecommons.org/licenses/by/4.0/', licenseLabel:'CC BY 4.0', photo:'yutu-2.webp' },
  { id:'chandrayaan', name:'Chandrayaan', year:'2023', title:'Chandrayaan-3 · Pragyan', note:'Pragyan explored near the Moon’s south polar region after Vikram landed.', imageLabel:'Rover on the Moon', alt:'The Pragyan rover on the lunar surface, filmed from the Vikram lander.', source:'https://www.isro.gov.in/ISRO_EN/Ch3_Video_Lunar_Orbit_Insertion.html', credit:'ISRO (cropped video still)', license:'https://www.isro.gov.in/Copyright_Policy.html', licenseLabel:'Image use policy', photo:'pragyan.webp' },
  { id:'artemis', name:'Artemis', year:'Ongoing', title:'Artemis · Blue Moon', note:'NASA’s Artemis program is building and testing landers for future Moon missions.', imageLabel:'Training cabin on Earth', alt:'The full-size Blue Moon crew cabin prototype inside a NASA training facility, with yellow stairs.', source:'https://www.nasa.gov/directorates/esdmd/artemis-campaign-development-division/human-landing-system-program/industry-moon-lander-training-cabin-lands-at-nasa-for-artemis/', credit:'NASA' },
] as const;
export type MissionId = typeof missions[number]['id'];
export function isMissionId(id:unknown): id is MissionId {
  return missions.some(m=>m.id===id);
}
const research = {
  apollo:{ url:'https://science.nasa.gov/resource/the-eagle-prepares-to-land/', prompt:'What year did Eagle land?', hint:'The date was July 20, 1969.' },
  change:{ url:'https://science.nasa.gov/resource/first-look-change-4/', prompt:'What year did Chang’e 4 land?', hint:'NASA says it landed January 3, 2019.' },
  chandrayaan:{ url:'https://science.nasa.gov/mission/chandrayaan-3/', prompt:'What year did Chandrayaan-3 land?', hint:'Look for August 23, 2023, the day Vikram landed.' },
  artemis:{ url:'https://www.nasa.gov/humans-in-space/artemis/', prompt:'Is Artemis finished or ongoing?', hint:'NASA lists missions still ahead. The program is ongoing.' },
} as const;
const slotLabels=['First','Second','Third','Last'] as const;
const deckOrder: MissionId[] = ['chandrayaan','apollo','artemis','change'];
const mission = (id:MissionId) => missions.find(m=>m.id===id)!;
const dragMission = (event:DragEvent, id:MissionId) => {
  event.dataTransfer.effectAllowed='move';
  event.dataTransfer.setData('text/plain',id);
};
function TimelinePuzzle({onFinish,previouslySolved}:{onFinish:()=>void;previouslySolved:boolean}) {
  const [slots,setSlots]=useState<(MissionId|null)[]>(()=>previouslySolved?missions.map(m=>m.id):[null,null,null,null]);
  const [picked,setPicked]=useState<MissionId|null>(null);
  const [checked,setChecked]=useState(previouslySolved);
  const [status,setStatus]=useState('Put the missions in order, from the earliest to today.');
  const filled=slots.every(Boolean);
  const correct=slots.filter((id,i)=>id===missions[i].id).length;
  const solved=checked&&correct===missions.length;
  const select=(id:MissionId)=>{
    setPicked(picked===id?null:id);
    setStatus(picked===id?'Card put back.':`${mission(id).name} selected. Choose a spot on the timeline.`);
  };
  const place=(id:MissionId,i:number)=>{
    setSlots(old=>{
      const next=[...old];const from=next.indexOf(id);
      if(from>=0)next[from]=next[i];
      next[i]=id;
      return next;
    });
    setPicked(null);setChecked(false);
    setStatus(`${mission(id).name} placed \“${slotLabels[i].toLowerCase()}\”. Move any card to change your answer.`);
  };
  const reset=()=>{
    setSlots([null,null,null,null]);setPicked(null);setChecked(false);
    setStatus('New round. Pick your first card!');
  };
  return <section className="gx-quiz gx-puzzle" aria-labelledby="gx-bonus">
    <span className="gm-kicker">TIMELINE CHALLENGE</span>
    <h3 id="gx-bonus">Put the Moon missions in order</h3>
    <p>Drag the cards into order, from the earliest landing to the program that’s still going. You can also tap a card, then tap a spot.</p>
    <div className="gx-deck" role="group" aria-label="Mission cards to place">
      {deckOrder.map(id=>{
        const used=slots.includes(id);
        return <button type="button" key={id} className="gx-token" aria-pressed={picked===id} disabled={used} draggable={!used}
          onDragStart={e=>dragMission(e,id)} onClick={()=>select(id)} aria-label={`Pick ${mission(id).name}`}>
          <img src={`${folder}${id}-illustration.webp`} alt="" draggable={false}/><b>{mission(id).name}</b><small>{mission(id).year} · {used?'Placed':'Move card'}</small>
        </button>;
      })}
    </div>
    <ol className="gx-slots" aria-label="Timeline drop targets">
      {missions.map((m,i)=>{
        const id=slots[i], right=checked&&id===m.id, wrong=checked&&!!id&&!right;
        return <li key={m.year}>
          <button type="button" className={'gx-slot'+(right?' gx-right':wrong?' gx-wrong':'')+(picked?' gx-ready':'')}
            aria-label={`${slotLabels[i]}: ${id?mission(id).name:'empty slot'}${right?', correct':wrong?', try again':''}`}
            aria-pressed={!!id&&picked===id}
            draggable={!!id}
            onDragStart={e=>{if(id)dragMission(e,id);}}
            onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}}
            onDrop={e=>{e.preventDefault();const dropped=e.dataTransfer.getData('text/plain');if(isMissionId(dropped))place(dropped,i);}}
            onClick={()=>{if(picked===id&&id)select(id);else if(picked)place(picked,i);else if(id)select(id);else setStatus('Pick a mission card first.');}}>
            <span className="gx-slot-year">{right?m.year:slotLabels[i]}</span>
            {id?<><img src={`${folder}${id}-illustration.webp`} alt="" draggable={false}/><b>{mission(id).name}</b></>:<><span className="gx-slot-plus" aria-hidden="true">+</span><span>Place card</span></>}
            {right&&<span className="gx-placement-result"><Check size={13}/> Correct</span>}
            {wrong&&<span className="gx-placement-result">Try again</span>}
          </button>
        </li>;
      })}
    </ol>
    <div className="gx-options">
      <button type="button" className="gm-btn solid" disabled={!filled||solved} onClick={()=>{setChecked(true);setPicked(null);if(correct===missions.length)onFinish();}}>{solved?'Timeline complete':'Check order'}</button>
      <button type="button" className="gm-btn soft" onClick={reset}>{solved?'Play again':'Start over'}</button>
    </div>
    <p className={'gx-puzzle-status'+(solved?' gx-solved':'')} role="status">{solved?'Mission complete! All four are in the right order.':checked?`${correct} of 4 are in the right place. Move the cards marked “Try again”, then check again.`:status}</p>
  </section>;
}

export default function GiffyExplore({ collected,onDiscover,onFinish,timelineFinished }: {collected: readonly MissionId[];onDiscover:(id:MissionId)=>void;onFinish:()=>void;timelineFinished:boolean}) {
  const [flipped,setFlipped]=useState<MissionId[]>([]);
  const [entries,setEntries]=useState<Partial<Record<MissionId,string>>>({});
  const [feedback,setFeedback]=useState<Partial<Record<MissionId,string>>>({});
  const all=collected.length===missions.length;
  const submit=(id:MissionId)=>{
    const entry=(entries[id]??'').trim().toLowerCase();
    if(entry===mission(id).year.toLowerCase()){
      onDiscover(id);
      setFeedback(old=>({...old,[id]:'Card collected!'}));
    }else{
      setFeedback(old=>({...old,[id]:entry?'Not quite. Look at the NASA page or open the hint.':id==='artemis'?'Choose a status first.':'Enter the four-digit year first.'}));
    }
  };

  return <>
    <p className="gm-lead">Flip a card, open its NASA mission page, and find the landing year. For Artemis, look for whether the program is still going. Collect all four to unlock the timeline.</p>
    <div className="gx-score" role="status" aria-live="polite"><Sparkles size={19}/> {all?'All 4 mission cards collected!':`${collected.length} of 4 mission cards collected`}</div>
    <ol className="gx-timeline gx-hunt-cards" aria-label="Moon mission research cards">
      {deckOrder.map(id=>{
        const m=mission(id);
        const back=flipped.includes(m.id), seen=collected.includes(m.id);
        const label=`${back?'Flip back:':'Reveal'} ${m.name}`;
        return <li className="gx-station" key={m.id}>
          <button type="button" className={'gx-card'+(back?' is-flipped':'')} aria-pressed={back} aria-label={label} aria-describedby={back?`gx-note-${m.id}`:undefined}
            onClick={()=>{setFlipped(items=>back?items.filter(d=>d!==m.id):[...items,m.id]);}}>
            <span className="gx-inner">
              <span className="gx-face gx-front" aria-hidden={back}>
                <img src={`${folder}${m.id}-illustration.webp`} alt="" draggable={false} width="116" height="157"/>
                <span className="gx-flip-hint"><RotateCw size={14}/> Flip card</span>
              </span>
              <span className="gx-face gx-back" aria-hidden={!back}>
                <img src={`${folder}${"photo" in m ? m.photo : m.id+"-photo.webp"}`} alt={m.alt} draggable={false} width="440" height="340"/>
                <span className="gx-kind"><Camera size={13}/> {m.imageLabel}</span>
                <strong>{m.title}</strong>
                <span className="gx-fact" id={`gx-note-${m.id}`}>{m.note}</span>
                <span className="gx-flip-back"><RotateCw size={12}/> Flip back</span>
              </span>
            </span>
          </button>
          <div className="gx-hunt-label"><strong>{m.name}</strong>{seen&&<span><Check size={13}/> {m.year} · Collected</span>}</div>
          {back&&!seen&&<form className="gx-research" onSubmit={event=>{event.preventDefault();submit(m.id);}} noValidate>
            <label htmlFor={`gx-entry-${m.id}`}>{research[m.id].prompt}</label>
            <a className="gx-research-link" href={research[m.id].url} target="_blank" rel="noopener noreferrer">Open NASA mission page ↗ <span className="gx-sr">(new tab)</span></a>
            {m.id==='artemis'?<select id={`gx-entry-${m.id}`} value={entries[m.id]??''} onChange={e=>setEntries(old=>({...old,[m.id]:e.target.value}))}><option value="">Choose a status</option><option value="Finished">Finished</option><option value="Ongoing">Ongoing</option></select>:<input id={`gx-entry-${m.id}`} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="Four-digit year" value={entries[m.id]??''} onChange={e=>setEntries(old=>({...old,[m.id]:e.target.value.replace(/[^0-9]/g,'')}))}/>}
            <button className="gm-btn soft" type="submit">Check answer</button>
            <details className="gx-hint"><summary>Need a hint?</summary><p>{research[m.id].hint}</p></details>
            {feedback[m.id]&&<p className="gx-research-feedback" role="status">{feedback[m.id]}</p>}
          </form>}
          {seen&&<span className="gx-sr" role="status">{m.name}: Card collected.</span>}
        </li>;
      })}
    </ol>
    {all?<TimelinePuzzle onFinish={onFinish} previouslySolved={timelineFinished}/>:<div className="gx-puzzle-lock"><strong>Timeline locked</strong><span>Find the answers for all four cards to unlock it.</span></div>}
    <details className="gx-sources"><summary>Photo credits and sources</summary><ul>{missions.map(m=><li key={m.id}><a href={m.source}>{m.title}</a> · {m.credit}{"license" in m&&<> · <a href={m.license}>{m.licenseLabel}</a></>}</li>)}</ul></details>
  </>;
}
