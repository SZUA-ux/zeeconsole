import { useState, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Aperture, Check, Clapperboard, Download, Layers3, Megaphone, Menu, Mic, Plus, Smartphone, Sparkles, X } from 'lucide-react';
import { brand, money, packages } from '../data';
import '@fontsource-variable/inter';
import './studio.css';

const studioName=brand.publicName||'Content Production';
const concepts=[
 {id:'social',category:'Social series',title:'One visit. Four stories.',note:'A month of vertical content from one location.',color:'lime',icon:Smartphone,beats:['An introduction to the team','A frequent customer question','Behind the scenes','An invitation to take the next step']},
 {id:'launch',category:'Campaign launch',title:'Make the launch land.',note:'A short-form rollout for a product or service launch.',color:'pink',icon:Megaphone,beats:['A teaser','A product or service reveal','A practical demonstration','A follow-up that answers questions']},
 {id:'editorial',category:'Brand editorial',title:'Put a face to the work.',note:'An interview-led series that shows how a business works.',color:'lavender',icon:Mic,beats:['The founder’s perspective','The process in practice','One overlooked detail','A final takeaway']},
];
const services=[
 {title:'Content strategy',body:'Find the stories your audience wants to hear, then turn them into a focused shot list and a simple publishing plan.',icon:Layers3},
 {title:'Video production',body:'Film at one location with planned lighting and sound. Choose a short-form session or scripted, directed production.',icon:Clapperboard},
 {title:'Social-first editing',body:'Turn the shoot into vertical cuts for weekly posting, with pacing and captions shaped around each story.',icon:Aperture},
];
const faqs=[
 ['What do I get from one filming visit?','Both packages include four vertical videos for weekly posting at one location by default. Each package lists the filming allowance, production scope and revision rounds.'],
 ['Can you help decide what to film?','Yes. Monthly Content includes topic preparation. Signature Production includes scripting and direction.'],
 ['Can I add photography?','Photography can be scoped alongside a shoot. The number of images and price need to be agreed before booking.'],
 ['Does this include posting or account management?','The packages cover planning, production and editing. Publishing and ongoing account management can be discussed separately.'],
 ['Does building a brief reserve a date?','The brief builder prepares a downloadable project summary. Dates, scope and any applicable VAT are confirmed separately.'],
];

function Reveal({children,className=''}:{children:ReactNode;className?:string}){
 const reduced=useReducedMotion();
 return <motion.div className={className} initial={false} whileInView={reduced?undefined:{y:[14,0],opacity:[.72,1]}} viewport={{once:true,amount:.2}} transition={{duration:.46,ease:[.2,.7,.2,1]}}>{children}</motion.div>;
}
function App(){
 const reduced=useReducedMotion();
 const [open,setOpen]=useState(false),[active,setActive]=useState(0),[choice,setChoice]=useState(''),[brief,setBrief]=useState(''),[error,setError]=useState('');
 const concept=concepts[active], ConceptIcon=concept.icon;
 function choose(id:string){setChoice(id);setBrief('');}
 function makeBrief(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  if(['business','location','goal'].some(key=>!String(form.get(key)??'').trim())){setError('Enter your business name, filming location and a goal for the content.');setBrief('');return;}
  setError('');
  const selected=packages.find(p=>p.id===form.get('package'));
  setBrief(['PROJECT BRIEF',String(form.get('business')).trim(),'Location: '+String(form.get('location')).trim(),'Production: '+(selected?selected.name+' ('+money(selected.price,true)+', before any applicable VAT)':'Scope to be discussed'),'Goals: '+String(form.get('goal')).trim()].join('\n\n'));
 }
 function download(){
  const url=URL.createObjectURL(new Blob([brief+'\n'],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='content-project-brief.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <MotionConfig reducedMotion="user">
 <a className="skip" href="#main">Skip to content</a>
 <header className="header"><div className="wrap nav"><a className="wordmark" href="#top"><span className="mark"><Aperture size={20}/></span>{studioName}</a>
 <button type="button" className="menu-toggle" aria-controls="navigation" aria-expanded={open} aria-label={open?'Close menu':'Open menu'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 <nav id="navigation" aria-label="Main" data-open={open} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();}}}>
 {['Services','Concepts','Pricing'].map(text=><a key={text} href={'#'+text.toLowerCase()} onClick={()=>setOpen(false)}>{text}</a>)}<a href="#brief" className="button button-small" onClick={()=>setOpen(false)}>Start a brief</a></nav></div></header>
 <main id="main">
 <section className="hero" id="top"><div className="wrap hero-grid">
 <div className="hero-content"><p className="eyebrow"><i/> Media &amp; content marketing</p>
 <h1>Make content<br/>worth <em>watching.</em></h1><p className="intro">Plan it, shoot it, cut it. We turn one filming visit into a month of social content for your business.</p>
 <div className="hero-actions"><motion.a whileTap={reduced?undefined:{scale:.97}} className="button" href="#brief"><Sparkles size={17} aria-hidden="true"/> Start a brief</motion.a><a className="text-link" href="#concepts">Explore concepts</a></div></div>
 <motion.div className="hero-art" initial={false} animate={reduced?undefined:{opacity:[.65,1],x:[12,0]}} transition={{duration:.55}}><img width="700" height="630" fetchPriority="high" src="/studio/editorial.svg" alt="Illustrated content plan, vertical video frame and performance graph arranged as an editorial collage"/></motion.div>
 </div><div className="wrap hero-strip"><span>Content strategy</span><i/><span>Video production</span><i/><span>Social-first editing</span></div></section>
 <section className="paper section" id="services"><div className="wrap"><Reveal><p className="eyebrow"><i/> What we do</p><h2>From idea to edit.</h2></Reveal>
 <div className="services">{services.map(({title,body,icon:Icon})=><Reveal className="service" key={title}><Icon size={25} strokeWidth={1.65} aria-hidden="true"/><h3>{title}</h3><p>{body}</p></Reveal>)}</div></div></section>
 <section className="section dark" id="concepts"><div className="wrap"><Reveal className="section-head"><div><p className="eyebrow"><i/> Campaign concepts</p><h2>See the story take shape.</h2></div><p>Illustrated examples of how we could structure a shoot or campaign.</p></Reveal>
 <div className="concept-selector" role="group" aria-label="Campaign concepts">{concepts.map((c,i)=><button type="button" key={c.id} aria-pressed={active===i} onClick={()=>setActive(i)}>{c.category}</button>)}</div>
 <AnimatePresence mode="wait" initial={false}><motion.div key={concept.id} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0}} transition={{duration:reduced?0:.18}} className="concept">
 <div className={'concept-poster '+concept.color} aria-hidden="true"><div className="poster-grid"/><div className="poster-orbit"/><div className="poster-cross">✳</div><ConceptIcon className="poster-icon" size={130} strokeWidth={.75}/></div>
 <div className="concept-copy"><p className="eyebrow">{concept.category}</p><h3>{concept.title}</h3><p>{concept.note}</p><ol>{concept.beats.map(beat=><li key={beat}>{beat}</li>)}</ol></div></motion.div></AnimatePresence>
 </div></section>
 <section className="paper section" id="pricing"><div className="wrap"><Reveal className="section-head"><div><p className="eyebrow"><i/> Production packages</p><h2>One shoot. Four edits.</h2></div><p>One location by default. Travel, scope and any applicable VAT are confirmed before booking.</p></Reveal>
 <div className="pricing">{packages.map(p=><Reveal key={p.id} className={'price-card '+p.id}><h3>{p.name}</h3><p className="price">{money(p.price,true)}</p><p>{p.deliverables}.</p><p>{p.scope}.</p><ul><li><Check size={17}/>{p.allowance} onsite</li><li><Check size={17}/>{p.revisions} consolidated revision {p.revisions===1?'round':'rounds'}</li></ul><a className="button" href="#brief" onClick={()=>choose(p.id)}>Brief this package</a></Reveal>)}</div>
 </div></section>
 <section className="dark section" id="brief"><div className="wrap brief-grid"><Reveal><p className="eyebrow"><i/> Project brief</p><h2>What are we<br/>making next?</h2><p className="brief-intro">Outline what you want to capture. Build a brief you can download and share.</p></Reveal>
 <form onSubmit={makeBrief} onChange={()=>{setBrief('');setError('');}} className="brief-form">
 <label>Business name<input name="business" required maxLength={120}/></label><label>Filming location<input name="location" required maxLength={160}/></label>
 <label>Production package<select name="package" value={choice} onChange={e=>choose(e.target.value)}><option value="">Help me choose</option>{packages.map(p=><option key={p.id} value={p.id}>{p.name} · {money(p.price,true)}</option>)}</select></label>
 <label>What should the content achieve?<textarea name="goal" rows={4} required maxLength={1500}/></label>
 <button type="submit" className="button">Build my brief</button>
 {error&&<p role="alert" className="brief-error">{error}</p>}
 {brief&&<div className="brief-result" role="status"><p>Your brief is ready to download.</p><button type="button" className="text-link" onClick={download}><Download size={17}/> Download brief</button>{brand.email&&<a className="text-link" href={'mailto:'+brand.email+'?subject=Content%20production%20brief&body='+encodeURIComponent(brief)}>Email the studio</a>}</div>}
 </form></div></section>
 <section className="paper section" id="faq"><div className="wrap faq"><Reveal><p className="eyebrow"><i/> FAQs</p><h2>Before we shoot.</h2></Reveal><div>{faqs.map(([q,a])=><details key={q}><summary>{q}<Plus size={20} aria-hidden="true"/></summary><p>{a}</p></details>)}</div></div></section>
 </main>
 <footer className="footer"><div className="wrap"><a className="wordmark" href="#top"><span className="mark"><Aperture size={20}/></span>{studioName}</a><a className="text-link" href="/portal/access">Client portal</a></div></footer>
 </MotionConfig>;
}

createRoot(document.getElementById('studio-root')!).render(<App/>);
