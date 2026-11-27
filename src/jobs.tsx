import { OperatorProject } from './portal';
import { GlassButton, GlassPanel } from './spatial';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Columns3, List, Plus } from 'lucide-react';
import { useConsole } from './context';
import { activity, date, demoDeliverables, jobMoney, jobStages, localToday, money, type Booking, type Deliverable, type Payment } from './data';
import { Badge } from './leads';
import { Empty, Field, SpatialSheet } from './ui';
const views=[{key:'list',label:'List',icon:List},{key:'board',label:'Board',icon:Columns3},{key:'calendar',label:'Calendar',icon:CalendarDays}];
function financialStatus(job:Booking){
 const {collected,outstanding}=jobMoney(job);
 if(!outstanding)return 'Paid';
 if(job.payments.at(-1)?.status==='Failed')return 'Payment failed';
 return collected>=job.deposit?'Balance due':'Deposit due';
}
export function Jobs(){
 const {state}=useConsole(),[query,setQuery]=useSearchParams();
 const [create,setCreate]=useState(query.has('lead'));
 const view=query.get('view')||'list';
 const jobs=[...state.jobs].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return <><div className="page-head"><div><h1>Production</h1><p>Manage bookings, filming dates and delivery in one workspace.</p></div><GlassButton tone="primary" onClick={()=>setCreate(true)}><Plus size={17}/> New demo job</GlassButton></div>
 <div className="view-toolbar"><div className="segmented" aria-label="Production view">{views.map(v=><button key={v.key} aria-pressed={view===v.key} onClick={()=>setQuery(v.key==='list'?{}:{view:v.key})}><v.icon size={16}/>{v.label}</button>)}</div><span>{jobs.length} demo jobs</span></div>
 {view==='board'?<div className="board">{jobStages.map(stage=><GlassPanel className="board-column" key={stage}><h2>{stage}</h2>{jobs.filter(j=>j.stage===stage).map(j=><JobTile key={j.id} job={j}/>)}{jobs.every(j=>j.stage!==stage)&&<p className="muted">No jobs</p>}</GlassPanel>)}</div>:view==='calendar'?<FilmingCalendar jobs={jobs}/>:<GlassPanel className="content-panel jobs-list"><h2>All bookings</h2>{jobs.length===0?<Empty>No jobs recorded.</Empty>:jobs.map(j=><JobTile key={j.id} job={j}/>)}</GlassPanel>}
 {create&&<JobEditor leadId={query.get('lead')||''} close={()=>{setCreate(false);if(query.has('lead'))setQuery({});}}/>}</>;
}
function FilmingCalendar({jobs}:{jobs:Booking[]}){
 const days=new Map<string,Booking[]>();
 for(const job of jobs)days.set(job.date,[...(days.get(job.date)??[]),job]);
 return <GlassPanel className="content-panel"><h2>Filming calendar</h2><p className="muted">Scheduled dates and times in Europe/London</p>
 {days.size===0?<Empty>No filming dates scheduled.</Empty>:[...days].map(([day,bookings])=><section key={day} className="agenda-day"><h3><CalendarDays size={15}/>{date(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</h3>{bookings.map(job=><Link className="agenda-booking" to={'/jobs/'+job.id} key={job.id}><time dateTime={job.date+'T'+job.time}>{job.time}</time><span className="job-summary"><strong>{job.client}</strong><small>{job.location}</small></span><Badge value={job.stage}/><ArrowRight size={15} className="row-arrow"/></Link>)}</section>)}</GlassPanel>;
}
function JobTile({job}:{job:Booking}){
 return <Link className="job-tile" to={'/jobs/'+job.id}><span className="calendar-tile"><small>{date(job.date,{month:'short'})}</small><strong>{Number(job.date.slice(8))}</strong></span><span className="job-summary"><strong>{job.client}</strong><small>{job.package.name} · {job.time}</small></span><Badge value={job.stage}/><Badge value={financialStatus(job)}/><ArrowRight size={15} className="row-arrow"/></Link>;
}
function JobEditor({job,leadId='',close}:{job?:Booking;leadId?:string;close:()=>void}){
 const {state,update,notify}=useConsole(),navigate=useNavigate();
 const [template,setTemplate]=useState(state.settings.packages[0].id),[error,setError]=useState('');
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  const value=(name:string)=>String(form.get(name)??'').trim();
  const fields={date:value('date'),time:value('time'),location:value('location'),estimate:value('estimate'),notes:value('notes'),brief:value('brief')};
  const lead=state.leads.find(l=>l.id===value('lead'));
  if(!fields.location||!fields.date||!fields.time||fields.estimate&&fields.estimate<fields.date||!job&&!lead){setError('Check the lead, filming details and delivery estimate.');return;}
  const id=job?.id||crypto.randomUUID();
  update(s=>{
   if(job)return {...s,jobs:s.jobs.map(j=>j.id===id?{...j,...fields,activity:[...j.activity,activity('Filming and production details updated')]}:j)};
   if(!lead)return s;
   const snapshot={...s.settings.packages.find(p=>p.id===template)!};
   const record:Booking={...fields,id,leadId:lead.id,client:lead.business,package:snapshot,deposit:Math.round(snapshot.price*s.settings.depositRate/100),stage:'Booked',agreement:{status:'Pending',version:'demo-v1'},payments:[],deliverables:demoDeliverables('Booked'),created:localToday(),activity:[activity('Demo booking created')]};
   return {...s,jobs:[record,...s.jobs],leads:s.leads.map(l=>l.id===lead.id?{...l,stage:'Booked',next:'Confirm shoot details',activity:[...l.activity,activity('Demo booking created')]}:l)};
  });
  close();notify(job?'Job details saved':'Demo job created');if(!job)navigate('/jobs/'+id);
 }
 return <SpatialSheet title={job?'Edit filming details':'Create demo job'} close={close}><form onSubmit={submit}><p className="muted">Filming date and time are recorded in Europe/London. Dates are for demo planning.</p><div className="form-grid">
 {!job&&<><Field label="Client lead"><select name="lead" required defaultValue={leadId}><option value="">Choose a lead</option>{state.leads.map(l=><option value={l.id} key={l.id}>{l.business}</option>)}</select></Field><Field label="Package"><select value={template} onChange={e=>setTemplate(e.target.value)}>{state.settings.packages.map(p=><option value={p.id} key={p.id}>{p.name} · {money(p.price)}</option>)}</select></Field></>}
 <Field label="Filming date"><input type="date" name="date" defaultValue={job?.date} required/></Field><Field label="Filming time (London)"><input type="time" name="time" defaultValue={job?.time||'10:00'} required/></Field><Field label="Filming location"><input name="location" defaultValue={job?.location} required/></Field><Field label="Delivery estimate"><input type="date" name="estimate" defaultValue={job?.estimate}/></Field><Field label="Brief"><textarea name="brief" defaultValue={job?.brief}/></Field><Field label="Production notes"><textarea name="notes" defaultValue={job?.notes}/></Field>
 </div>{error&&<p className="notice error" role="alert">{error}</p>}<div className="form-actions"><GlassButton tone="primary">{job?'Save job details':'Create demo job'}</GlassButton></div></form></SpatialSheet>;
}
export function JobDetail(){
 const {id}=useParams(),{state,patchJob,notify}=useConsole();
 const [editing,setEditing]=useState(false),[payment,setPayment]=useState(false);
 const job=state.jobs.find(j=>j.id===id);
 if(!job)return <Empty>Booking unavailable. <Link to="/jobs">Back to production</Link></Empty>;
 const balance=jobMoney(job);
 const updateDeliverable=(index:number,status:Deliverable['status'])=>patchJob(job.id,{deliverables:job.deliverables.map((d,i)=>i===index?{...d,status}:d),activity:[...job.activity,activity(job.deliverables[index].title+' marked '+status.toLowerCase())]});
 const thread=state.threads.find(t=>t.leadId===job.leadId);
 return <><Link className="back-link" to="/jobs"><ArrowLeft size={15}/> Production</Link><div className="page-head"><div><h1>{job.client}</h1><p>{job.package.name} · Demo booking</p></div><GlassButton tone="secondary" onClick={()=>setEditing(true)}>Edit filming details</GlassButton></div>
 {balance.outstanding>0&&<p className="notice balance-note" role="status"><strong>{money(balance.outstanding)} outstanding.</strong> Remaining balance due {date(job.date)} before filming starts.</p>}
 <div className="detail-grid">
 <GlassPanel className="content-panel"><div className="section-head"><h2>Production details</h2><Badge value={job.stage}/></div><dl className="fact-grid"><div><dt>Filming</dt><dd>{date(job.date)} · {job.time} London time</dd></div><div><dt>Location</dt><dd>{job.location}</dd></div><div><dt>Delivery estimate</dt><dd>{job.estimate?date(job.estimate):job.project?job.package.turnaround:date(job.estimate)}</dd></div><div><dt>Package snapshot</dt><dd>{job.package.name} · {money(job.package.price)}</dd></div></dl><p className="muted">{job.package.deliverables} · {job.package.allowance} · {job.package.revisions} consolidated revision {job.package.revisions===1?'round':'rounds'}</p>
 <Field label="Production stage"><select value={job.stage} onChange={e=>{const stage=e.target.value as Booking['stage'];patchJob(job.id,{stage,activity:[...job.activity,activity('Production stage changed from '+job.stage+' to '+stage)]});notify('Production stage updated');}}>{jobStages.map(s=><option key={s}>{s}</option>)}</select></Field>
 <h3>Brief</h3><p className="prewrap">{job.brief||'No brief recorded'}</p><h3>Notes</h3><p className="prewrap">{job.notes||'No production notes'}</p></GlassPanel>
 <GlassPanel className="content-panel"><div className="section-head"><h2>Agreement and payments</h2><Badge value={financialStatus(job)}/></div><dl className="fact-grid"><div><dt>Agreement</dt><dd>{job.agreement.status} · {job.agreement.version}</dd></div><div><dt>Demo deposit</dt><dd>{money(job.deposit)}</dd></div><div><dt>Cash recorded</dt><dd>{money(balance.collected)}</dd></div><div><dt>Refunds recorded</dt><dd>{money(balance.refunds)}</dd></div></dl>
 {job.payments.length===0?<p className="muted">No payments recorded.</p>:<ul className="activity-list">{job.payments.map(p=><li key={p.id}><span>{p.type} · {money(p.amount)} <Badge value={p.status}/></span><small>{date(p.date)}</small></li>)}</ul>}
 <div className="form-actions">{job.agreement.status==='Pending'&&<GlassButton tone="secondary" onClick={()=>{patchJob(job.id,{agreement:{...job.agreement,status:'Demo accepted'},activity:[...job.activity,activity('Demo agreement acceptance recorded')]});notify('Demo agreement updated');}}>Record demo agreement</GlassButton>}<GlassButton tone="secondary" disabled={balance.outstanding===0} onClick={()=>setPayment(true)}>Record demo payment</GlassButton></div></GlassPanel>
 <GlassPanel className="content-panel"><h2>Deliverables</h2>{job.deliverables.map((d,i)=><Field key={d.title} label={d.title}><select value={d.status} onChange={e=>updateDeliverable(i,e.target.value as Deliverable['status'])}><option>Planned</option><option>Ready</option></select></Field>)}</GlassPanel>
 <GlassPanel className="content-panel"><h2>Messages and activity</h2><div className="thread-links"><Link to={'/leads/'+job.leadId}>Lead record <ArrowRight size={13}/></Link>{thread&&<Link to={'/inbox/'+job.leadId}>Open conversation <ArrowRight size={13}/></Link>}</div>{thread?.messages.at(-1)&&<p className="muted">Latest thread · {thread.messages.at(-1)?.subject}</p>}{job.activity.length===0?<p className="muted">No recent activity.</p>:<ul className="activity-list">{[...job.activity].reverse().map(a=><li key={a.id}><span>{a.text}</span><small>{date(a.at)}</small></li>)}</ul>}</GlassPanel>
 {job.project&&<OperatorProject job={job}/>}
 </div>
 {editing&&<JobEditor job={job} close={()=>setEditing(false)}/>}
 {payment&&<PaymentEditor job={job} close={()=>setPayment(false)}/>}
 </>;
}
function PaymentEditor({job,close}:{job:Booking;close:()=>void}){
 const {patchJob,notify}=useConsole();
 const balance=jobMoney(job);
 const type=balance.collected<job.deposit?'Deposit':'Balance';
 const amount=type==='Deposit'?Math.min(job.deposit-balance.collected,balance.outstanding):balance.outstanding;
 return <SpatialSheet title="Record demo payment" close={close}><p className="notice">{type} · {money(amount)}. This records a sample payment outcome only.</p><form onSubmit={e=>{e.preventDefault();const status=new FormData(e.currentTarget).get('status') as Payment['status'];patchJob(job.id,{payments:[...job.payments,{id:crypto.randomUUID(),type,amount,status,date:localToday()}],activity:[...job.activity,activity('Demo '+type.toLowerCase()+' outcome: '+status.toLowerCase())]});notify('Demo payment outcome saved');close();}}><Field label="Sample payment outcome"><select name="status"><option value="Recorded">Recorded</option><option value="Failed">Failed</option></select></Field><div className="form-actions"><GlassButton tone="primary">Save demo payment</GlassButton></div></form></SpatialSheet>;
}
