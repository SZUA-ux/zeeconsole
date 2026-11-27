import { ProposalEditor } from './proposal';
import { GlassButton, GlassPanel } from './spatial';
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, FileUp, Mail, Plus, Search, Sparkles } from 'lucide-react';
import { activity, date, isSuppressed, leadStages, normalizeEmail, type Lead, type State } from './data';
import { useConsole } from './context';
import { Empty, Field, SpatialSheet, RefreshList, IOSSwitch } from './ui';
import { Importer, safeUrl, validEmail } from './importer';

export function LeadList(){
 const {state, update, refresh, notify}=useConsole();
 const [query,setQuery]=useState(''),[stage,setStage]=useState(''),[industry,setIndustry]=useState('');
 const [params,setParams]=useSearchParams();
 const importOpen=params.get('import')==='1';
 const leads=state.leads.filter(l=>(!stage||l.stage===stage)&&(!industry||l.industry===industry)&&[l.business,l.industry,l.city,l.email,l.contact].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 return <><div className="page-head"><div><h1>Leads</h1><p>Research, qualify and follow up with prospective clients.</p></div><GlassButton tone="primary" onClick={()=>setParams({import:'1'})}><FileUp size={17}/> Import CSV</GlassButton></div>
 <GlassPanel className="directory"><div className="filters"><label className="search-field"><Search size={17}/><input aria-label="Search leads" placeholder="Search leads…" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filter by stage" value={stage} onChange={e=>setStage(e.target.value)}><option value="">All stages</option>{leadStages.map(s=><option key={s}>{s}</option>)}</select><select aria-label="Filter by industry" value={industry} onChange={e=>setIndustry(e.target.value)}><option value="">All industries</option>{[...new Set(state.leads.map(l=>l.industry).filter(Boolean))].sort().map(s=><option key={s}>{s}</option>)}</select></div>
 <RefreshList refresh={refresh}>{leads.length===0?<Empty>No leads match your filters.</Empty>:<div className="lead-table">
 <div className="lead-row lead-header" aria-hidden="true"><span>Business</span><span>Industry / Location</span><span>Stage</span><span>Last contact</span><span>Next action</span><span/></div>
 {leads.map(l=><Link to={'/leads/'+l.id} className="lead-row" key={l.id}><span className="business-cell"><span className="avatar">{l.business.split(/\s+/).slice(0,2).map(s=>s[0]).join('')}</span><strong>{l.business}</strong></span><span className="lead-industry">{l.industry||'Unknown'}<small>{l.city||'Unknown'}</small></span><span><Badge value={l.stage}/></span><span className="lead-contact">{date(l.lastContact)}</span><span className="lead-next">{l.next||'No action set'}</span><ArrowRight size={15} className="row-arrow"/></Link>)}</div>}</RefreshList>
 <div className="directory-footer">{leads.length} of {state.leads.length} demo leads</div></GlassPanel>
 {importOpen&&<Importer leads={state.leads} close={()=>setParams({})} commit={incoming=>{update(s=>({...s,leads:[...incoming,...s.leads]}));notify('Demo leads imported');}}/>}</>;
}
export function Badge({value}:{value:string}){const tone=['Interested','Delivered','Paid','Demo accepted','Proposal accepted'].includes(value)?'green':['Failed','Suppressed','Balance due'].includes(value)?'rose':['New lead','Draft ready','Client review','Preparing','Pending','Payment failed','Deposit due'].includes(value)?'coral':'sand';return <span className={'badge '+tone}>{value}</span>;}
const tabs=['Overview','Strategy','Messages','Activity'];
export function LeadDetail(){
 const {id,tab}=useParams(),{state,patchLead,update,notify}=useConsole();
 const lead=state.leads.find(l=>l.id===id);
 if(!lead)return <Empty>Lead unavailable. <Link to="/leads">Back to leads</Link></Empty>;
 const current=tabs.find(t=>t.toLowerCase()===tab)||'Overview';
 const base='/leads/'+id;
 const suppressed=isSuppressed(state,lead);
 return <><Link className="back-link" to="/leads"><ArrowLeft size={15}/> Leads</Link><div className="page-head"><div><h1>{lead.business}</h1><p>{lead.industry||'Unknown industry'} · {lead.city||'Unknown location'} {suppressed&&<>· <Badge value="Suppressed"/></>}</p></div><Link className="secondary" to={'/jobs?lead='+lead.id}><Plus size={16}/> Create demo job</Link></div>
 <nav aria-label="Lead workspace" className="tabs">{tabs.map(t=><Link key={t} to={base+(t==='Overview'?'':'/'+t.toLowerCase())} aria-current={current===t?'page':undefined}>{t}</Link>)}</nav>
 {current==='Overview'&&<Facts key={lead.id} lead={lead}/>}
 {current==='Strategy'&&<Strategy key={lead.id} lead={lead}/>}
 {current==='Messages'&&<LeadMessages key={lead.id} lead={lead}/>}
 {current==='Activity'&&<GlassPanel className="content-panel"><h2>Activity</h2><ul className="activity-list">{[...lead.activity].reverse().map(a=><li key={a.id}><span>{a.text}</span><small>{date(a.at)}</small></li>)}</ul></GlassPanel>}
 <GlassPanel className="content-panel record-controls"><div className="form-grid"><Field label="Lead stage"><select value={lead.stage} onChange={e=>patchLead(lead.id,{stage:e.target.value as Lead['stage'],activity:[...lead.activity,activity('Lead stage changed to '+e.target.value)]})}>{leadStages.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Next action"><input value={lead.next} onChange={e=>patchLead(lead.id,{next:e.target.value})}/></Field></div>
 <IOSSwitch label="Suppress outreach" checked={suppressed} detail={lead.email?'Applies to this email across demo leads.':'Add a contact email before updating suppression.'} change={value=>{if(!lead.email){notify('Add a contact email before updating suppression.');return;}const email=normalizeEmail(lead.email);update(s=>({...s,suppression:value?[...new Set([...s.suppression,email])]:s.suppression.filter(a=>a!==email),threads:s.threads.map(t=>state.leads.some(l=>l.id===t.leadId&&normalizeEmail(l.email)===email)&&value?{...t,followUpQueued:false}:t)}));notify(value?'Outreach suppressed':'Suppression removed');}}/></GlassPanel>
 </>;
}
const factLabels={business:'Business name',website:'Website',email:'Email',industry:'Industry',city:'City',contact:'Contact name',services:'Services',socials:'Social URLs',notes:'Manual research note'};
function Facts({lead}:{lead:Lead}){
 const {patchLead,notify}=useConsole();
 const [editing,setEditing]=useState(false),[source,setSource]=useState(false),[error,setError]=useState('');
 const keys=Object.keys(factLabels) as (keyof typeof factLabels)[];
 return <div className="detail-grid"><GlassPanel className="content-panel"><div className="section-head"><div><h2>Business facts</h2><p>Last research review · {date(lead.reviewedAt)}</p></div><GlassButton tone="secondary" onClick={()=>{setError('');setEditing(true);}}>Edit facts</GlassButton></div>
 <dl className="fact-grid">{keys.filter(k=>k!=='notes').map(k=><div key={k}><dt>{factLabels[k]}</dt><dd>{k==='website'&&safeUrl(lead.website)?<a href={safeUrl(lead.website)?.href} target="_blank" rel="noreferrer">{lead.website} <ArrowUpRight size={13}/></a>:lead[k]||'Unknown'}</dd></div>)}</dl>
 <h3>Manual research note</h3><p className="muted prewrap">{lead.notes||'Unknown · no note recorded'}</p></GlassPanel>
 <GlassPanel className="content-panel"><div className="section-head"><div><h2>Research evidence</h2><p>Record the source behind each observation.</p></div><GlassButton tone="secondary" onClick={()=>{setError('');setSource(true);}}>Add source</GlassButton></div>
 {lead.evidence.length===0?<Empty>Unknown · no sourced evidence recorded.</Empty>:lead.evidence.map((item,i)=><article className="evidence" key={i}><strong>{item.observation}</strong><small>{date(item.recordedAt)}</small><a href={safeUrl(item.url)?.href} target="_blank" rel="noreferrer">{item.url} <ArrowUpRight size={13}/></a></article>)}</GlassPanel>
 {editing&&<SpatialSheet title="Edit business facts" close={()=>setEditing(false)}><form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const patch=Object.fromEntries(keys.map(k=>[k,String(data.get(k)).trim()])) as Pick<Lead,keyof typeof factLabels>;if(!patch.business||patch.website&&!safeUrl(patch.website)||patch.email&&!validEmail(patch.email)){setError('Enter a business name and check the website and email.');return;}patchLead(lead.id,{...patch,reviewedAt:new Date().toISOString(),activity:[...lead.activity,activity('Business facts reviewed')]});setEditing(false);notify('Business facts saved');}}><div className="form-grid">{keys.map(k=><Field key={k} label={factLabels[k]}>{k==='notes'?<textarea name={k} defaultValue={lead[k]} placeholder="Unknown"/>:<input name={k} defaultValue={lead[k]} placeholder="Unknown" required={k==='business'}/>}</Field>)}</div>{error&&<p role="alert" className="notice error">{error}</p>}<div className="form-actions"><GlassButton tone="primary">Save facts</GlassButton></div></form></SpatialSheet>}
 {source&&<SpatialSheet title="Add source evidence" close={()=>setSource(false)}><form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget),url=safeUrl(String(data.get('url')).trim()),observation=String(data.get('observation')).trim(),recordedAt=new Date().toISOString();if(!url||!observation){setError('Enter a website URL and factual observation.');return;}patchLead(lead.id,{evidence:[...lead.evidence,{url:url.href,observation,recordedAt}],reviewedAt:recordedAt,activity:[...lead.activity,activity('Manual source evidence added')]});setSource(false);notify('Source added');}}><Field label="Source URL"><input name="url" required/></Field><Field label="Factual observation"><textarea name="observation" required/></Field>{error&&<p role="alert" className="notice error">{error}</p>}<div className="form-actions"><GlassButton tone="primary">Save source</GlassButton></div></form></SpatialSheet>}
 </div>;
}
function Strategy({lead}:{lead:Lead}){
 const {patchLead,notify}=useConsole();const [strategy,setStrategy]=useState(lead.strategy);
 return <GlassPanel className="content-panel"><div className="section-head"><div><h2>Outreach strategy</h2><p>Use the evidence in this record to shape an initial approach.</p></div><GlassButton tone="secondary" onClick={()=>{setStrategy('Demo fixture for '+lead.business+'\n1. Introduce the business with a short, factual walkthrough.\n2. Explain one common customer question.\n3. Show a behind-the-scenes moment with consent.\nEvidence: '+(lead.evidence[0]?.observation||'Unknown — add a source before using specific claims.'));notify('Sample strategy loaded');}}><Sparkles size={16}/> Load demo strategy</GlassButton></div>
 <Field label="Strategy notes"><textarea className="long-text" value={strategy} onChange={e=>setStrategy(e.target.value)}/></Field><div className="form-actions"><GlassButton tone="primary" onClick={()=>{patchLead(lead.id,{strategy,activity:[...lead.activity,activity('Strategy saved')]});notify('Strategy saved');}}>Save strategy</GlassButton></div>
 <div className="proposal-row"><div><strong>Proposal record</strong><small>{lead.proposal?.status||'No proposal recorded'}</small></div><GlassButton tone="secondary" disabled={lead.proposal?.status==='Accepted'} onClick={()=>{patchLead(lead.id,{stage:'Proposal accepted',next:'Create a demo booking',proposal:{...lead.proposal,token:lead.proposal?.token||crypto.randomUUID(),status:'Accepted'},activity:[...lead.activity,activity('Demo proposal acceptance recorded')]});notify('Demo proposal acceptance recorded');}}>Record demo acceptance</GlassButton></div>
 <ProposalEditor lead={lead}/>
 </GlassPanel>;
}
export function appendSend(s:State,leadId:string,subject:string,body:string,recipient:string,reply=false){
 const lead=s.leads.find(l=>l.id===leadId);
 if(!lead||normalizeEmail(lead.email)!==normalizeEmail(recipient)||!validEmail(recipient)||isSuppressed(s,lead))return s;
 const at=new Date().toISOString();
 const thread=s.threads.find(t=>t.leadId===leadId)??{leadId,messages:[],unread:false,replyDraft:'',followUpQueued:false};
 const updated={...thread,replyDraft:reply?'':thread.replyDraft,messages:[...thread.messages,{id:crypto.randomUUID(),direction:'out' as const,subject,body,at,recipient}]};
 return {...s,threads:[updated,...s.threads.filter(t=>t.leadId!==leadId)],leads:s.leads.map(l=>l.id===leadId?{...l,lastContact:at,subject:reply?l.subject:subject,body:reply?l.body:body,stage:['New lead','Researching','Draft ready'].includes(l.stage)?'Contacted':l.stage,next:reply?'Wait for demo reply':'Watch for a reply',activity:[...l.activity,activity('Outgoing message recorded in simulation')]}:l)};
}
export function SendReview({lead,subject,body,close,reply=false,onSent}:{lead:Lead;subject:string;body:string;close:()=>void;reply?:boolean;onSent?:()=>void}){
 const {state,update,notify}=useConsole(),[approved,setApproved]=useState(false);
 const blocked=isSuppressed(state,lead)||!validEmail(lead.email);
 return <SpatialSheet title="Review demo send" close={close}><p className="notice">Simulation only. The message will be added to the demo thread.</p><dl className="review-facts"><dt>Recipient</dt><dd>{lead.email||'Unknown'}</dd><dt>Subject</dt><dd>{subject}</dd></dl><p className="message-preview prewrap">{body}</p><p className="muted">Review contact eligibility and personalisation evidence before approving outreach.</p><label className="check-label"><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/> I reviewed the recipient and message.</label>{blocked&&<p role="alert" className="notice error">Sending is blocked for this recipient.</p>}<div className="form-actions"><GlassButton tone="secondary" onClick={close}>Cancel</GlassButton><GlassButton tone="primary" disabled={!approved||blocked} onClick={()=>{update(s=>appendSend(s,lead.id,subject,body,lead.email,reply));close();onSent?.();notify('Demo send recorded');}}>Approve &amp; send demo</GlassButton></div></SpatialSheet>;
}
function LeadMessages({lead}:{lead:Lead}){
 const {state,patchLead,notify}=useConsole();
 const [subject,setSubject]=useState(lead.subject),[body,setBody]=useState(lead.body),[review,setReview]=useState(false);
 const thread=state.threads.find(t=>t.leadId===lead.id);
 const blocked=isSuppressed(state,lead)||!validEmail(lead.email);
 return <GlassPanel className="content-panel"><div className="section-head"><div><h2>Outreach draft</h2><p>Personalise the message using recorded evidence.</p></div><GlassButton tone="secondary" onClick={()=>{setSubject('Four short videos for '+lead.business);setBody('Hi '+(lead.contact.split(' ')[0]||'there')+',\n\nI have an initial idea for a four-video series for '+lead.business+'. '+(lead.services?'One video could explain '+lead.services.toLowerCase().replace(/\.$/,'')+'. ':'')+'Would you like to see an outline?');notify('Sample email draft loaded');}}><Sparkles size={16}/> Load demo draft</GlassButton></div>
 <div className="notice"><strong>Recipient</strong> {lead.email||'Unknown'}<br/><strong>Personalisation evidence</strong> {lead.evidence[0]?.observation||'Unknown · no source recorded'}<br/><strong>Proposal link</strong> {lead.proposal?<Link to={'/proposal/'+lead.proposal.token}>Preview client proposal</Link>:'Save a proposal in Strategy to create a link'}</div>
 {blocked&&<p role="status" className="notice error">{isSuppressed(state,lead)?'Sending is blocked. This recipient is suppressed.':'Sending requires a valid recipient email.'}</p>}
 <Field label="Subject"><input value={subject} onChange={e=>setSubject(e.target.value)}/></Field><Field label="Message"><textarea className="long-text" value={body} onChange={e=>setBody(e.target.value)}/></Field>
 <div className="form-actions">{thread&&<Link className="text-button" to={'/inbox/'+lead.id}>Open thread <ArrowRight size={15}/></Link>}<GlassButton tone="secondary" onClick={()=>{patchLead(lead.id,{subject,body,activity:[...lead.activity,activity('Outreach draft saved')]});notify('Draft saved');}}>Save draft</GlassButton><GlassButton tone="primary" disabled={blocked||!subject.trim()||!body.trim()} onClick={()=>setReview(true)}><Mail size={16}/> Review demo send</GlassButton></div>
 {review&&<SendReview lead={lead} subject={subject.trim()} body={body.trim()} close={()=>setReview(false)}/>}</GlassPanel>;
}
