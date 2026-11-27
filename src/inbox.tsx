import { GlassButton, GlassPanel } from './spatial';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Inbox as InboxIcon, MailPlus } from 'lucide-react';
import { activity, date, isSuppressed, type EmailThread, type Lead } from './data';
import { useConsole } from './context';
import { Empty, Field, RefreshList } from './ui';
import { validEmail } from './importer';
import { SendReview } from './leads';
export function Inbox(){
 const {id}=useParams(),{state,refresh}=useConsole();
 const threads=[...state.threads].sort((a,b)=>(b.messages.at(-1)?.at??'').localeCompare(a.messages.at(-1)?.at??''));
 const thread=threads.find(t=>t.leadId===id),lead=state.leads.find(l=>l.id===id);
 return <><div className="page-head"><div><h1>Inbox</h1><p>Demo conversations and replies across the lead pipeline.</p></div></div>
 <div className="inbox-grid"><GlassPanel className="content-panel threads"><h2>Threads <span className="count">{threads.filter(t=>t.unread).length} unread</span></h2><RefreshList refresh={refresh}>{threads.length===0?<Empty>No conversations yet.</Empty>:threads.map(t=>{
  const l=state.leads.find(l=>l.id===t.leadId),last=t.messages.at(-1);
  return <Link className="thread-row" aria-current={id===t.leadId?'page':undefined} to={'/inbox/'+t.leadId} key={t.leadId}><span><strong>{l?.business||'Unknown business'}</strong><small>{last?.subject||'No subject'}</small></span><span><small>{last?date(last.at):''}</small>{t.unread&&<span className="unread-dot" aria-label="Unread"/>}</span></Link>;
 })}</RefreshList></GlassPanel>
 {thread&&lead?<Conversation key={lead.id} lead={lead} thread={thread}/>:<GlassPanel className="content-panel inbox-empty"><InboxIcon size={27}/><h2>Choose a conversation</h2><p className="muted">Open a thread to read messages and draft a reply.</p></GlassPanel>}</div></>;
}
function Conversation({lead,thread}:{lead:Lead;thread:EmailThread}){
 const {state,update,notify}=useConsole();
 const [body,setBody]=useState(thread.replyDraft),[review,setReview]=useState(false);
 const job=state.jobs.find(j=>j.leadId===lead.id);
 const subject='Re: '+(thread.messages[0]?.subject||'Your enquiry').replace(/^Re:\s*/i,'');
 const blocked=isSuppressed(state,lead)||!validEmail(lead.email);
 const id=lead.id;
 useEffect(()=>{update(s=>s.threads.some(t=>t.leadId===id&&t.unread)?{...s,threads:s.threads.map(t=>t.leadId===id?{...t,unread:false}:t)}:s);},[id,update]);
 function simulateReply(){
  const at=new Date().toISOString();
  update(s=>({...s,threads:s.threads.map(t=>t.leadId===id?{...t,unread:false,followUpQueued:false,messages:[...t.messages,{id:crypto.randomUUID(),subject,at,direction:'in',body:'Thanks for the outline. We’re interested. Could you share the next steps for booking a filming visit?'}]}:t),leads:s.leads.map(l=>l.id===id?{...l,stage:['Booked','Proposal accepted','Closed'].includes(l.stage)?l.stage:'Interested',next:'Review the demo reply',lastContact:at,activity:[...l.activity,activity('Incoming demo reply recorded. Any queued follow-up stopped.')]}:l)}));notify('Sample reply added');
 }
 return <GlassPanel className="content-panel conversation"><div className="section-head"><div><h2>{lead.business}</h2><p>Next action · {lead.next||'None set'}</p></div><GlassButton tone="secondary" onClick={simulateReply} disabled={!thread.messages.some(m=>m.direction==='out')}><MailPlus size={16}/> Add sample reply</GlassButton></div>
 <div className="thread-links"><Link to={'/leads/'+lead.id}>Lead record <ArrowRight size={13}/></Link>{job&&<Link to={'/jobs/'+job.id}>Job record <ArrowRight size={13}/></Link>}</div>
 <div className="message-stack">{thread.messages.map(m=><article key={m.id} className={'message '+(m.direction==='out'?'out':'')}><small>{m.direction==='out'?'Outgoing · demo send recorded':'Incoming · sample reply'} · {date(m.at)}</small><strong>{m.subject}</strong><p className="prewrap">{m.body}</p></article>)}</div>
 {blocked&&<p className="notice error" role="status">Sending is blocked for this recipient.</p>}
 <Field label="Reply draft"><textarea value={body} onChange={e=>setBody(e.target.value)}/></Field><div className="form-actions"><GlassButton tone="secondary" onClick={()=>{update(s=>({...s,threads:s.threads.map(t=>t.leadId===id?{...t,replyDraft:body}:t)}));notify('Reply draft saved');}}>Save reply draft</GlassButton><GlassButton tone="primary" disabled={blocked||!body.trim()} onClick={()=>setReview(true)}>Review reply</GlassButton></div>
 {review&&<SendReview lead={lead} subject={subject} body={body.trim()} reply close={()=>setReview(false)} onSent={()=>setBody('')}/>}</GlassPanel>;
}
