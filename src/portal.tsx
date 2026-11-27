import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Clapperboard, FileVideo, LayoutGrid, MessageCircle } from 'lucide-react';
import { activity, bookingTotal, date, jobStages, money, normalizeEmail, type Booking, type ClientMessage } from './data';
import { useConsole } from './context';
import { appendClientMessage, balanceTerms, demoEmail, ownsDemoProject, settleBalance, updateProject } from './phase2-data';
import { AgreementList, ClientFrame, PackageDetails } from './proposal';
import { GlassButton, GlassPanel } from './spatial';
import { Empty, Field, SpatialSheet } from './ui';

const sessionKey='z-console-demo-client';
function readSession(){try{return sessionStorage.getItem(sessionKey)??'';}catch{return '';}}
export function resetDemoClientSession(){try{sessionStorage.removeItem(sessionKey);}catch{/* The session is already unavailable. */}}
const portalTabs=[{path:'',label:'Overview',icon:LayoutGrid},{path:'/project',label:'Project',icon:Clapperboard},{path:'/messages',label:'Messages',icon:MessageCircle},{path:'/files',label:'Files',icon:FileVideo}];
export function DemoAccess(){
 const {state,update}=useConsole(),location=useLocation(),navigate=useNavigate();
 const [email,setEmail]=useState<string>(location.state?.email??''),[error,setError]=useState('');
 const normalized=normalizeEmail(email);
 const exists=state.accounts?.includes(normalized);
 return <ClientFrame><div className="client-narrow"><GlassPanel className="content-panel checkout-panel">
 <span className="metric-icon coral"><CheckCircle2 size={19}/></span><h1>Demo account access</h1>
 <p>Use the .example email from your checkout to restore a booking saved in this browser. This is simulated access and uses no passwords or identity verification.</p>
 <form onSubmit={e=>{
  e.preventDefault();
  const job=state.jobs.filter(j=>j.project?.email===normalized).sort((a,b)=>b.created.localeCompare(a.created))[0];
  if(!demoEmail(email)||!job){setError('No demo booking was found for that .example email in this browser.');return;}
  try{sessionStorage.setItem(sessionKey,normalized);}catch{setError('Browser session storage is unavailable.');return;}
  update(s=>s.accounts?.includes(normalized)?s:{...s,accounts:[...(s.accounts??[]),normalized]});
  navigate('/portal/'+job.id);
 }}><Field label="Booking demo email"><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="alex@studio.example" autoComplete="off"/></Field>
 {error&&<p role="alert" className="notice error">{error}</p>}
 <div className="form-actions"><GlassButton tone="primary">{exists?'Access your existing account':'Create your account'}</GlassButton></div></form>
 </GlassPanel></div></ClientFrame>;
}
export function Portal(){
 const {id,tab}=useParams(),{state}=useConsole(),navigate=useNavigate();
 const email=readSession();
 const bookings=state.jobs.filter(job=>ownsDemoProject(state,email,job));
 const job=bookings.find(j=>j.id===id);
 if(!job)return <ClientFrame><div className="client-narrow"><GlassPanel className="content-panel"><h1>Client portal</h1><p className="muted">Use demo account access to open a booking saved in this browser.</p><GlassButton to="/portal/access">Demo account access</GlassButton></GlassPanel></div></ClientFrame>;
 const base='/portal/'+job.id;
 const current=portalTabs.find(item=>item.path==='/'+tab)??portalTabs[0];
 return <ClientFrame nav={<nav aria-label="Client workspace" className="client-nav">{portalTabs.map(item=><NavLink key={item.label} to={base+item.path} end><item.icon size={17}/>{item.label}</NavLink>)}</nav>}>
 <div className="page-head portal-heading"><div><h1>{current.label==='Overview'?job.client:current.label}</h1><p>{job.package.name} · Demo project</p></div>
 <div className="client-account">{bookings.length>1&&<label><span className="muted">Project</span><select aria-label="Switch project" value={job.id} onChange={e=>navigate('/portal/'+e.target.value)}>{bookings.map(j=><option key={j.id} value={j.id}>{j.client} · {date(j.date)}</option>)}</select></label>}<GlassButton onClick={()=>{resetDemoClientSession();navigate('/portal/access');}}>Sign out of demo</GlassButton></div></div>
 {current.label==='Overview'&&<div className="client-split"><div className="client-stack"><Schedule job={job}/><GlassPanel className="content-panel"><h2>Project status</h2><ol className="production-progress">{jobStages.map((stage,i)=><li key={stage} aria-current={stage===job.stage?'step':undefined} data-complete={i<jobStages.indexOf(job.stage)}>{stage}</li>)}</ol><Link className="text-button" to={base+'/project'}>Open project <ArrowRight size={15}/></Link></GlassPanel></div><Billing job={job}/></div>}
 {current.label==='Project'&&<div className="client-split"><div className="client-stack"><GlassPanel className="content-panel"><h2>{job.package.name}</h2><PackageDetails pkg={job.package}/>{job.project?.photography&&<p>{job.project.photography.quantity} edited photos · {money(job.project.photography.price)}</p>}</GlassPanel><Briefing key={job.id} job={job}/></div><div className="client-stack"><Schedule job={job}/><Billing job={job}/><AgreementRecord job={job}/></div></div>}
 {current.label==='Messages'&&<ProjectMessages key={job.id} job={job} from="client"/>}
 {current.label==='Files'&&<ClientFiles key={job.id} job={job}/>}
 </ClientFrame>;
}
function Schedule({job}:{job:Booking}){
 return <GlassPanel className="content-panel portal-schedule"><span className="metric-icon sand"><CalendarDays size={17}/></span><h2>Filming visit</h2><dl className="fact-grid"><div><dt>Date and time</dt><dd>{date(job.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {job.time} London</dd></div><div><dt>Location</dt><dd>{job.location}</dd></div><div><dt>Delivery estimate</dt><dd>{job.estimate?date(job.estimate):job.package.turnaround}</dd></div><div><dt>Current stage</dt><dd>{job.stage}</dd></div></dl></GlassPanel>;
}
function Billing({job}:{job:Booking}){
 const {update,notify}=useConsole(),[review,setReview]=useState(false);
 const {total,paid,outstanding}=balanceTerms(job);
 return <GlassPanel className="content-panel"><h2>Demo payments</h2><dl className="price-summary"><div><dt>Total price</dt><dd>{money(total)}</dd></div><div><dt>Demo deposit paid</dt><dd>{money(paid)}</dd></div><div><dt>Outstanding balance</dt><dd>{money(outstanding)}</dd></div></dl>
 <p className="muted">Balance due {date(job.date)} before filming starts.</p>
 <ul className="activity-list">{job.payments.filter(p=>p.status==='Recorded').map(p=><li key={p.id}><span>{p.type} · {money(p.amount)}</span><small>{date(p.date)}</small></li>)}</ul>
 {outstanding>0&&<div className="form-actions"><GlassButton tone="primary" onClick={()=>setReview(true)}>Simulate balance payment</GlassButton></div>}
 {review&&<SpatialSheet title="Review demo balance payment" close={()=>setReview(false)}><p>{money(outstanding)} would be recorded for this demo project. No card details or real payment are required.</p><div className="form-actions"><GlassButton tone="primary" onClick={()=>{update(s=>settleBalance(s,job.id));setReview(false);notify('Demo balance recorded');}}>Record demo balance</GlassButton></div></SpatialSheet>}
 </GlassPanel>;
}
function AgreementRecord({job}:{job:Booking}){
 const {agreement}=job;
 function download(){
  const content=['Z Console · Demo acceptance record',agreement.version,job.client,job.id,'Typed name: '+agreement.signer,'Demo acceptance recorded: '+agreement.acceptedAt,...(agreement.terms??[])].join('\n\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='z-console-demo-agreement.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <GlassPanel className="content-panel"><h2>Accepted agreement</h2><p className="muted">{agreement.version} · {agreement.status}</p><p>Typed name: {agreement.signer} · {date(agreement.acceptedAt??'')}</p>
 <details><summary>View accepted terms</summary><AgreementList terms={agreement.terms??[]}/></details><div className="form-actions"><GlassButton onClick={download}>Download acceptance record</GlassButton></div></GlassPanel>;
}
function Briefing({job}:{job:Booking}){
 const {update,notify}=useConsole();
 const q=job.project?.questionnaire;
 return <GlassPanel className="content-panel"><h2>Briefing questionnaire</h2><p className="muted">Share synthetic notes to help the studio prepare.</p><form onSubmit={e=>{
  e.preventDefault();const data=new FormData(e.currentTarget);
  const questionnaire={goal:String(data.get('goal')).trim(),topics:String(data.get('topics')).trim(),onsite:String(data.get('onsite')).trim()};
  update(s=>updateProject(s,job.id,current=>({...current,project:{...current.project!,questionnaire},activity:[...current.activity,activity('Client briefing questionnaire saved')]})));notify('Demo brief saved');
 }}><Field label="What should the videos achieve?"><textarea name="goal" required defaultValue={q?.goal}/></Field><Field label="Topics or priorities"><textarea name="topics" defaultValue={q?.topics}/></Field><Field label="Onsite information"><textarea name="onsite" defaultValue={q?.onsite}/></Field><div className="form-actions"><GlassButton tone="primary">Save briefing questionnaire</GlassButton></div></form></GlassPanel>;
}
export function ProjectMessages({job,from}:{job:Booking;from:ClientMessage['from']}){
 const {update,notify}=useConsole(),[body,setBody]=useState('');
 return <GlassPanel className="content-panel"><h2>{from==='client'?'Project conversation':'Client portal messages'}</h2>
 {job.project?.messages.length?<div className="message-stack">{job.project.messages.map(m=><article key={m.id} className={'message '+(m.from===from?'out':'')}><small>{m.from==='client'?'Client':'Studio'} · {date(m.at)}</small><p className="prewrap">{m.body}</p></article>)}</div>:<Empty>No project messages yet.</Empty>}
 <form onSubmit={e=>{e.preventDefault();if(!body.trim())return;update(s=>appendClientMessage(s,job.id,from,body));setBody('');notify(from==='client'?'Message shared with the studio':'Reply shared in the client portal');}}>
 <Field label={from==='client'?'Message to the studio':'Reply to client'}><textarea required value={body} onChange={e=>setBody(e.target.value)} maxLength={4000}/></Field><div className="form-actions"><GlassButton tone="primary">{from==='client'?'Send demo message':'Send portal reply'}</GlassButton></div></form></GlassPanel>;
}
function ClientFiles({job}:{job:Booking}){
 const {update,notify}=useConsole(),[notes,setNotes]=useState('');
 const project=job.project!;
 const review=project.reviews.find(r=>r.round===project.round);
 const approved=project.reviews.some(r=>r.decision==='Approved');
 const revisionCount=project.reviews.filter(r=>r.decision==='Revision requested').length;
 const published=project.published.length>0;
 function decide(decision:'Approved'|'Revision requested'){
  if(!published||review||approved||decision==='Revision requested'&&(!notes.trim()||revisionCount>=job.package.revisions))return;
  update(s=>updateProject(s,job.id,current=>{
   const p=current.project!;
   if(p.round!==project.round||!p.published.length||p.reviews.some(r=>r.round===p.round||r.decision==='Approved')||
      decision==='Revision requested'&&p.reviews.filter(r=>r.decision==='Revision requested').length>=current.package.revisions)return current;
   return {...current,project:{...p,reviews:[...p.reviews,{round:p.round,decision,notes:decision==='Approved'?'':notes.trim(),at:new Date().toISOString()}]},activity:[...current.activity,activity('Client delivery review: '+decision)]};
  }));
  setNotes('');notify(decision==='Approved'?'Delivery approved':'Consolidated revision request sent');
 }
 return <div className="client-stack"><GlassPanel className="content-panel"><h2>Shared deliverables</h2><p className="muted">Sample files demonstrate preview and review.</p>
 {published?<div className="package-grid">{project.published.map(i=><article key={i} className="file-tile"><h3>{job.deliverables[i]?.title}</h3>{i===4?<a href="/demo/production-still.svg" target="_blank" rel="noreferrer"><img src="/demo/production-still.svg" alt="Synthetic production sample still"/></a>:<video controls preload="none" poster="/demo/production-still.svg" aria-label={job.deliverables[i]?.title+' demo sample'} src="/demo/production-sample.mp4"/>}</article>)}</div>:<Empty>The studio hasn’t published files yet.</Empty>}
 </GlassPanel><GlassPanel className="content-panel"><h2>Delivery review</h2><p>{revisionCount} of {job.package.revisions} consolidated revision rounds requested.</p>
 {project.reviews.length>0&&<ul className="activity-list">{project.reviews.map(r=><li key={r.round}><span><strong>Delivery {r.round} · {r.decision}</strong>{r.notes&&<p className="prewrap">{r.notes}</p>}</span><small>{date(r.at)}</small></li>)}</ul>}
 {published&&!review&&!approved&&<><div className="form-actions"><GlassButton tone="primary" onClick={()=>decide('Approved')}>Approve delivery</GlassButton></div>
 {revisionCount<job.package.revisions&&<form onSubmit={e=>{e.preventDefault();decide('Revision requested');}}><Field label="Consolidated revision notes"><textarea required maxLength={4000} value={notes} onChange={e=>setNotes(e.target.value)}/></Field><div className="form-actions"><GlassButton disabled={!notes.trim()}>Request one revision round</GlassButton></div></form>}</>}
 </GlassPanel></div>;
}
export function OperatorProject({job}:{job:Booking}){
 const {update,notify}=useConsole();
 const project=job.project!;
 const approved=project.reviews.some(r=>r.decision==='Approved');
 const requested=project.reviews.some(r=>r.round===project.round&&r.decision==='Revision requested');
 const ready=job.deliverables.flatMap((d,i)=>d.status==='Ready'?[i]:[]);
 const changed=ready.join(',')!==project.published.join(',');
 const q=project.questionnaire;
 return <><GlassPanel className="content-panel"><h2>Client project</h2><p className="muted">{project.contact} · {project.email} · {money(bookingTotal(job))} demo order</p>
 <h3>Client briefing</h3>{q?<dl className="fact-grid"><div><dt>Goal</dt><dd>{q.goal}</dd></div><div><dt>Topics</dt><dd>{q.topics||'None supplied'}</dd></div><div><dt>Onsite</dt><dd>{q.onsite||'None supplied'}</dd></div></dl>:<p className="muted">No questionnaire submitted.</p>}
 <h3>Delivery status</h3><p>{project.published.length} files published · {project.round?('Delivery '+project.round):'Awaiting first publication'}</p>
 {project.reviews.map(r=><div className="notice" key={r.round}><strong>Delivery {r.round} · {r.decision}</strong>{r.notes&&<p className="prewrap">{r.notes}</p>}</div>)}
 <div className="form-actions"><GlassButton tone="primary" disabled={!ready.length||approved||!changed&&!requested} onClick={()=>{
  update(s=>updateProject(s,job.id,current=>{
   const p=current.project!;
   const files=current.deliverables.flatMap((d,i)=>d.status==='Ready'?[i]:[]);
   if(p.round!==project.round||!files.length||p.reviews.some(r=>r.decision==='Approved'))return current;
   return {...current,project:{...p,published:files,round:p.round+1},activity:[...current.activity,activity('Demo deliverables published to client portal')]};
  }));notify('Demo files published');
 }}>{requested?'Publish revised demo delivery':'Publish ready demo files'}</GlassButton></div></GlassPanel><ProjectMessages key={job.id} job={job} from="studio"/></>;
}
export function ClientRouteFocus(){
 const {pathname}=useLocation();
 useEffect(()=>{window.scrollTo(0,0);if(document.activeElement!==document.body)document.getElementById('main')?.focus({preventScroll:true});document.title=(pathname.startsWith('/proposal')?'Proposal':'Client workspace')+' · Z Console';},[pathname]);
 return null;
}
