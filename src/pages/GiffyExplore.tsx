import { useState } from 'react';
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
export default function GiffyExplore({ collected,onDiscover }: {collected: readonly MissionId[];onDiscover:(id:MissionId)=>void}) {
  const [flipped,setFlipped]=useState<MissionId[]>([]);
  const [answer,setAnswer]=useState<MissionId|null>(null);
  const all=collected.length===missions.length;
  return <>
    <p className="gm-lead">Flip each card to see a real mission image and discover what the mission did. Collect all four to unlock Giffy’s bonus question.</p>
    <div className="gx-score" role="status" aria-live="polite"><Sparkles size={19}/> {all?'All 4 mission cards collected!':`${collected.length} of 4 mission cards collected`}</div>
    <ol className="gx-timeline" aria-label="Moon landing timeline">
      {missions.map(m=>{
        const back=flipped.includes(m.id), seen=collected.includes(m.id);
        const label=`${back?'Flip back:':'Reveal'} ${m.name}, ${m.year}`;
        return <li className="gx-station" key={m.id}>
          <button type="button" className={'gx-card'+(back?' is-flipped':'')} aria-pressed={back} aria-label={label} aria-describedby={back?`gx-note-${m.id}`:undefined}
            onClick={()=>{setFlipped(items=>back?items.filter(d=>d!==m.id):[...items,m.id]);if(!back)onDiscover(m.id);}}>
            <span className="gx-inner">
              <span className="gx-face gx-front" aria-hidden={back}>
                <img src={`${folder}${m.id}-illustration.webp`} alt="" width="116" height="157"/>
                <span className="gx-flip-hint"><RotateCw size={14}/> Flip card</span>
              </span>
              <span className="gx-face gx-back" aria-hidden={!back}>
                <img src={`${folder}${"photo" in m ? m.photo : m.id+"-photo.webp"}`} alt={m.alt} width="440" height="340"/>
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
    {all&&<section className="gx-quiz" aria-labelledby="gx-bonus"><span className="gm-kicker">BONUS CHALLENGE</span><h3 id="gx-bonus">Which mission first landed on the far side?</h3>
      <div className="gx-options">{missions.map(m=><button type="button" key={m.id} className="gm-btn soft" aria-pressed={answer===m.id} onClick={()=>setAnswer(m.id)}>{m.name}</button>)}</div>
      <p role="status">{answer==='change'?'That’s right! Chang’e 4 landed on the far side in 2019.':answer?'Not quite. Flip the cards and look again.':'Use the timeline cards to find the clue.'}</p>
    </section>}
    <details className="gx-sources"><summary>Photo credits and sources</summary><ul>{missions.map(m=><li key={m.id}><a href={m.source}>{m.title}</a> · {m.credit}{"license" in m&&<> · <a href={m.license}>{m.licenseLabel}</a></>}</li>)}</ul></details>
  </>;
}
