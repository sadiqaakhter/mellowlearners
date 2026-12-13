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
const deckOrder: MissionId[] = ['chandrayaan','apollo','artemis','change'];
const mission = (id:MissionId) => missions.find(m=>m.id===id)!;
const dragMission = (event:DragEvent, id:MissionId) => {
  event.dataTransfer.effectAllowed='move';
  event.dataTransfer.setData('text/plain',id);
};
function TimelinePuzzle() {
  const [slots,setSlots]=useState<(MissionId|null)[]>([null,null,null,null]);
  const [picked,setPicked]=useState<MissionId|null>(null);
  const [checked,setChecked]=useState(false);
  const [status,setStatus]=useState('Put the missions in order, from the earliest to today.');
  const filled=slots.every(Boolean);
  const correct=slots.filter((id,i)=>id===missions[i].id).length;
  const solved=checked&&correct===missions.length;
  const select=(id:MissionId)=>{
    setPicked(picked===id?null:id);
    setStatus(picked===id?'Card put back.':`${mission(id).name} selected. Choose a year on the timeline.`);
  };
  const place=(id:MissionId,i:number)=>{
    setSlots(old=>{
      const next=[...old];const from=next.indexOf(id);
      if(from>=0)next[from]=next[i];
      next[i]=id;
      return next;
    });
    setPicked(null);setChecked(false);
    setStatus(`${mission(id).name} placed at ${missions[i].year}. Move any card to change your answer.`);
  };
  const reset=()=>{
    setSlots([null,null,null,null]);setPicked(null);setChecked(false);
    setStatus('New round. Pick your first card!');
  };
  return <section className="gx-quiz gx-puzzle" aria-labelledby="gx-bonus">
    <span className="gm-kicker">TIMELINE CHALLENGE</span>
    <h3 id="gx-bonus">Put the Moon missions in order</h3>
    <p>Drag a card onto a year, or tap a card and then tap a year. The flip cards above have the clues.</p>
    <div className="gx-deck" role="group" aria-label="Mission cards to place">
      {deckOrder.map(id=>{
        const used=slots.includes(id);
        return <button type="button" key={id} className="gx-token" aria-pressed={picked===id} disabled={used} draggable={!used}
          onDragStart={e=>dragMission(e,id)} onClick={()=>select(id)} aria-label={`Pick ${mission(id).name}`}>
          <img src={`${folder}${id}-illustration.webp`} alt="" draggable={false}/><b>{mission(id).name}</b><small>{used?'Placed':'Move card'}</small>
        </button>;
      })}
    </div>
    <ol className="gx-slots" aria-label="Timeline drop targets">
      {missions.map((m,i)=>{
        const id=slots[i], right=checked&&id===m.id, wrong=checked&&!!id&&!right;
        return <li key={m.year}>
          <button type="button" className={'gx-slot'+(right?' gx-right':wrong?' gx-wrong':'')+(picked?' gx-ready':'')}
            aria-label={`${m.year}: ${id?mission(id).name:'empty slot'}${right?', correct':wrong?', try again':''}`}
            aria-pressed={!!id&&picked===id}
            draggable={!!id}
            onDragStart={e=>{if(id)dragMission(e,id);}}
            onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}}
            onDrop={e=>{e.preventDefault();const dropped=e.dataTransfer.getData('text/plain');if(isMissionId(dropped))place(dropped,i);}}
            onClick={()=>{if(picked===id&&id)select(id);else if(picked)place(picked,i);else if(id)select(id);else setStatus('Pick a mission card first.');}}>
            <span className="gx-slot-year">{m.year}</span>
            {id?<><img src={`${folder}${id}-illustration.webp`} alt="" draggable={false}/><b>{mission(id).name}</b></>:<><span className="gx-slot-plus" aria-hidden="true">+</span><span>Place card</span></>}
            {right&&<span className="gx-placement-result"><Check size={13}/> Correct</span>}
            {wrong&&<span className="gx-placement-result">Try again</span>}
          </button>
        </li>;
      })}
    </ol>
    <div className="gx-options">
      <button type="button" className="gm-btn solid" disabled={!filled||solved} onClick={()=>{setChecked(true);setPicked(null);}}>{solved?'Timeline complete':'Check order'}</button>
      <button type="button" className="gm-btn soft" onClick={reset}>{solved?'Play again':'Start over'}</button>
    </div>
    <p className={'gx-puzzle-status'+(solved?' gx-solved':'')} role="status">{solved?'Mission complete! All four are in the right order.':checked?`${correct} of 4 are in the right place. Move the cards marked “Try again”, then check again.`:status}</p>
  </section>;
}

export default function GiffyExplore({ collected,onDiscover }: {collected: readonly MissionId[];onDiscover:(id:MissionId)=>void}) {
  const [flipped,setFlipped]=useState<MissionId[]>([]);
  const all=collected.length===missions.length;
  return <>
    <p className="gm-lead">Flip each card to see a real mission image and discover what the mission did. Then use the clues to build your own timeline below.</p>
    <div className="gx-score" role="status" aria-live="polite"><Sparkles size={19}/> {all?'All 4 mission cards collected!':`${collected.length} of 4 mission cards collected`}</div>
    <ol className="gx-timeline" aria-label="Moon landing timeline">
      {missions.map(m=>{
        const back=flipped.includes(m.id), seen=collected.includes(m.id);
        const label=`${back?'Flip back:':'Reveal'} ${m.name}, ${m.year}`;
        return <li className="gx-station" key={m.id}>
          <button type="button" draggable onDragStart={e=>dragMission(e,m.id)} className={'gx-card'+(back?' is-flipped':'')} aria-pressed={back} aria-label={label} aria-describedby={back?`gx-note-${m.id}`:undefined}
            onClick={()=>{setFlipped(items=>back?items.filter(d=>d!==m.id):[...items,m.id]);if(!back)onDiscover(m.id);}}>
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
          <div className="gx-date"><strong>{m.name}</strong><span className="gx-dot" aria-hidden="true">{seen&&<Check size={12}/>}</span><span>{m.year}</span>{seen&&<span className="gx-sr">Collected</span>}</div>
        </li>;
      })}
    </ol>
    <TimelinePuzzle/>
    <details className="gx-sources"><summary>Photo credits and sources</summary><ul>{missions.map(m=><li key={m.id}><a href={m.source}>{m.title}</a> · {m.credit}{"license" in m&&<> · <a href={m.license}>{m.licenseLabel}</a></>}</li>)}</ul></details>
  </>;
}
