import GiffySubmitFrame from './GiffySubmitFrame';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, Check, ExternalLink, Search, Send } from 'lucide-react';
import './giffy-detective.css';

export type DetectiveSubmission = { question:string; answer:string; sourceUrl:string; review:string; verdict:string };
type Exchange = { question:string; answer:string; sourceUrl?:string };
const sources = [
  { name:'The Moon’s atmosphere', url:'https://science.nasa.gov/moon/lunar-atmosphere/' },
  { name:'Moon facts', url:'https://science.nasa.gov/moon/facts/' },
  { name:'Apollo 11 mission', url:'https://www.nasa.gov/history/apollo-11-mission-overview/' },
];
const topics = [
  { question:'Would a parachute work on the Moon?', words:/parachute|atmosphere|air\b|oxygen|breathe|wind/, answer:'A parachute needs air to slow something down. The Moon’s atmosphere is so thin that a parachute cannot slow a lander there. Check how NASA describes the Moon’s atmosphere.', source:0 },
  { question:'Is gravity weaker on the Moon?', words:/gravit|weigh|jump|bounce/, answer:'Yes. Surface gravity on the Moon is about one-sixth as strong as on Earth. Your mass stays the same, but you would weigh less. Look for the gravity fact on NASA’s Moon page.', source:1 },
  { question:'How did Apollo 11 land?', words:/apollo|eagle|armstrong|thruster|engine|rockets?|landed|how.*land|land.*how|slow.*land|landing/, answer:'Apollo 11’s Eagle used a descent engine to slow down. The crew helped guide it to the Sea of Tranquility. See what NASA says about the engine and the landing.', source:2 },
  { question:'Why does the Moon have craters?', words:/crater|meteor|asteroid/, answer:'Many craters are marks left when asteroids or other space rocks hit the Moon. Its thin atmosphere does little to stop them. Look for impacts in NASA’s Moon facts.', source:1 },
];
const verdicts=['Supported by my source','Needs a correction','I couldn’t verify it'];
const sourceLink=(value:string)=>{
  try { const u=new URL(value.trim()); return u.protocol==='https:' && !!u.hostname && !u.username && !u.password ? u.href : ''; } catch { return ''; }
};
export default function GiffyDetective({giffyArt,submitted,onSubmit}:{giffyArt:string;submitted:DetectiveSubmission|null;onSubmit:(value:DetectiveSubmission)=>void}) {
  const [exchanges,setExchanges]=useState<Exchange[]>(()=>submitted?[{question:submitted.question,answer:submitted.answer}]:[]);
  const [question,setQuestion]=useState('');
  const [url,setUrl]=useState(submitted?.sourceUrl??'');
  const [verdict,setVerdict]=useState(submitted?.verdict??'');
  const [review,setReview]=useState(submitted?.review??'');
  const [error,setError]=useState('');
  const scroll=useRef<HTMLDivElement>(null);
  const latest=exchanges.at(-1);
  const cleanUrl=sourceLink(url);
  const saved=!!submitted && submitted.question===latest?.question && submitted.answer===latest?.answer && submitted.sourceUrl===cleanUrl && submitted.review===review.trim() && submitted.verdict===verdict;
  useEffect(()=>{const el=scroll.current;if(el&&exchanges.length)el.scrollTop=el.scrollHeight;},[exchanges.length]);
  function ask(raw:string) {
    const value=raw.trim().slice(0,220);
    if (!value) return;
    const topic=topics.find(item=>item.words.test(value.toLowerCase()));
    const answer=topic?.answer??'This practice chat doesn’t cover that question yet. Try asking about Moon gravity, parachutes, craters, or Apollo 11, or look up your question on NASA’s Moon page.';
    setExchanges(items=>[...items.slice(-7),{question:value,answer,sourceUrl:sources[topic?.source??1].url}]);
    setQuestion(''); setUrl(''); setVerdict(''); setReview(''); setError('');
  }
  function submit(e:FormEvent) {
    e.preventDefault();
    if (!latest) {setError('Ask Melluna a question first.');return;}
    if (!cleanUrl) {setError('Add a source using an https:// link, or use a NASA link above.');return;}
    if (!verdict || !review.trim()) {setError('Choose a verdict and write what your source helped you check.');return;}
    onSubmit({question:latest.question,answer:latest.answer,sourceUrl:cleanUrl,review:review.trim(),verdict});
    setError('');
  }
  return <div className="gdt">
    <header className="gdt-hero">
      <div><span><Search size={16} aria-hidden="true"/> GIFFY’S RESEARCH DESK</span><h3>Ask. Check. Explain.</h3><p>Giffy has a Moon question. Ask Melluna, look for evidence, then decide whether you trust the answer.</p></div>
    </header>
    <section className="gdt-panel" aria-labelledby="gdt-chat-title">
      <h4 id="gdt-chat-title"><Bot size={21} aria-hidden="true"/> 1. Chat with Melluna</h4>
      <p className="gdt-muted">Melluna is a practice chat with prepared Moon answers, not a live AI. Don't include names or personal details.</p>
      <div className="gdt-log" ref={scroll} role="log" aria-label="Melluna conversation" tabIndex={0}>
        <p className="gdt-bubble"><strong>Melluna</strong> Hi, detective! Ask me a Moon question. Then see whether NASA’s evidence agrees with me.</p>
        {exchanges.map((item,i)=><div className="gdt-exchange" key={i}>
          <p className="gdt-bubble gdt-ask"><strong>You</strong> {item.question}</p>
          <p className="gdt-bubble"><strong>Melluna</strong> {item.answer}{item.sourceUrl&&<a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">Open the NASA source <ExternalLink size={13} aria-hidden="true"/></a>}</p>
        </div>)}
      </div>
      <form className="gdt-input-row" onSubmit={e=>{e.preventDefault();ask(question);}}>
        <div><label htmlFor="gdt-question">Your question</label><input id="gdt-question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={220} placeholder="Ask about the Moon…"/></div>
        <button className="gm-btn solid" disabled={!question.trim()}>Ask Melluna <Send size={16} aria-hidden="true"/></button>
      </form>
      <div className="gdt-chips" aria-label="Example questions">{topics.slice(0,3).map(topic=><button type="button" key={topic.question} onClick={()=>ask(topic.question)}>{topic.question}</button>)}</div>
    </section>
    <form className="gdt-panel gdt-review" onSubmit={submit} noValidate>
      <h4><Search size={20} aria-hidden="true"/> 2. Find your evidence</h4>
      <p>Open an original source to check Melluna’s latest answer. Use one below or paste a research link you found.</p>
      <ul className="gdt-sources">{sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">NASA: {source.name} <ExternalLink size={13} aria-hidden="true"/></a><button type="button" onClick={()=>{setUrl(source.url);setError('');}} aria-label={`Use NASA: ${source.name}`}>Use link</button></li>)}</ul>
      <label htmlFor="gdt-url">Research source link</label><input id="gdt-url" type="url" value={url} onChange={e=>{setUrl(e.target.value);setError('');}} maxLength={500} placeholder="https://…"/>
      <GiffySubmitFrame art={giffyArt}>
        <h4 className="gm-submit-heading">3. Write your detective review</h4>
        <div><label htmlFor="gdt-verdict">What did you decide?</label><select id="gdt-verdict" value={verdict} onChange={e=>{setVerdict(e.target.value);setError('');}}><option value="">Choose a verdict</option>{verdicts.map(v=><option key={v}>{v}</option>)}</select></div>
        <div><label htmlFor="gdt-review">How helpful was Melluna’s answer? What did your source show?</label><textarea id="gdt-review" rows={4} value={review} maxLength={600} onChange={e=>{setReview(e.target.value);setError('');}} placeholder="Melluna helped me… My source showed…"/></div>
        {error&&<p className="gdt-error" role="alert">{error}</p>}
        <button type="submit" className="gm-btn solid">Submit AI Detective <Check size={17} aria-hidden="true"/></button>
        {saved&&<p className="gdt-saved" role="status"><Check size={16} aria-hidden="true"/> AI Detective submitted.</p>}
      </GiffySubmitFrame>
    </form>
  </div>;
}

