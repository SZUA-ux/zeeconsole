import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Clapperboard, Copy, ExternalLink, Film } from 'lucide-react';
import { activity, date, money, normalizeEmail, type CheckoutStatus, type DemoOrder, type Lead, type PackageSnapshot } from './data';
import { useConsole } from './context';
import { agreementTerms, agreementVersion, demoEmail, demoSlots, proposalCopy, settleOrder, slotKey } from './phase2-data';
import { GlassButton, GlassPanel } from './spatial';
import { Empty, Field } from './ui';

export function ProposalEditor({lead}:{lead:Lead}) {
 const {patchLead,notify}=useConsole();
 const initial=proposalCopy(lead);
 const [intro,setIntro]=useState(initial.introduction),[concepts,setConcepts]=useState(initial.concepts);
 const path=lead.proposal&&'/proposal/'+lead.proposal.token;
 return <div className="proposal-editor"><h3>Personalised proposal</h3><p className="muted">Only the introduction and concepts below appear on the client proposal.</p>
 <GlassButton type="button" onClick={()=>{const copy=proposalCopy({...lead,proposal:undefined});setIntro(copy.introduction);setConcepts(copy.concepts);}}>Load from saved strategy</GlassButton>
 <form onSubmit={e=>{e.preventDefault();if(!intro.trim()||concepts.some(c=>!c.trim()))return;
  patchLead(lead.id,{proposal:{token:lead.proposal?.token??crypto.randomUUID(),status:lead.proposal?.status??'Draft',introduction:intro.trim(),concepts:concepts.map(c=>c.trim())},activity:[...lead.activity,activity('Client proposal saved')]});notify('Proposal saved');
 }}>
 <Field label="Client introduction"><textarea required value={intro} onChange={e=>setIntro(e.target.value)}/></Field>
 {concepts.map((concept,i)=><Field key={i} label={'Video concept '+(i+1)}><input required value={concept} onChange={e=>setConcepts(values=>values.map((v,j)=>i===j?e.target.value:v))}/></Field>)}
 <div className="form-actions">{path&&<><GlassButton to={path} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Preview proposal</GlassButton><GlassButton type="button" onClick={async()=>{try{await navigator.clipboard.writeText(new URL(path,location.origin).href);notify('Proposal link copied');}catch{notify('Open the proposal to copy its address.');}}}><Copy size={15}/> Copy proposal link</GlassButton></>}<GlassButton tone="primary">Save proposal</GlassButton></div>
 </form></div>;
}
export function PackageDetails({pkg}:{pkg:PackageSnapshot}) {
 return <><p className="package-scope"><strong>{pkg.deliverables}.</strong> {pkg.scope}.</p>
 <dl className="fact-grid package-facts">
 <div><dt>Filming</dt><dd>{pkg.allowance}</dd></div><div><dt>Format</dt><dd>{pkg.format} · {pkg.videoLength}</dd></div>
 <div><dt>Revisions</dt><dd>{pkg.revisions} consolidated {pkg.revisions===1?'round':'rounds'}</dd></div><div><dt>Delivery estimate</dt><dd>{pkg.turnaround}</dd></div>
 </dl><p className="muted">{pkg.travel} {pkg.vat}.</p></>;
}
export function ClientFrame({children,nav}:{children:React.ReactNode;nav?:React.ReactNode}) {
 return <div className="shell client-shell"><a className="skip-link" href="#main">Skip to content</a>
 <header className="topbar client-topbar"><span className="client-brand"><span className="brandmark">Z</span><span><strong>Z Console</strong><small>Client workspace</small></span></span><span className="demo-pill"><i/> Demo mode</span></header>
 {nav}<main id="main" tabIndex={-1} className="main client-main">{children}</main></div>;
}
export function ProposalPage(){
 const {token=''}=useParams(),{state}=useConsole();
 const lead=state.leads.find(l=>l.proposal?.token===token);
 return <ClientFrame>{lead?<ProposalJourney key={token} lead={lead} token={token}/>:<Empty>This demo proposal is unavailable in this browser.</Empty>}</ClientFrame>;
}
function ProposalJourney({lead,token}:{lead:Lead;token:string}){
 const {state,update}=useConsole();
 const order=state.orders?.[token];
 const [step,setStep]=useState(order?'checkout':'proposal');
 const reviewSnapshot=useRef<{details:typeof details;rate:number}|null>(null);
 const moved=useRef(false);
 useEffect(()=>{if(moved.current)document.getElementById('main')?.focus({preventScroll:true});},[step,order?.status==='Succeeded']);
 const [packageId,setPackage]=useState(order?.package.id??state.settings.packages[0].id);
 const [photo,setPhoto]=useState(Boolean(order?.photography));
 const [slot,setSlot]=useState(order?slotKey(order):'');
 const [contact,setContact]=useState(order?.contact??''),[email,setEmail]=useState(order?.email??''),[location,setLocation]=useState(order?.location??'');
 const [signer,setSigner]=useState(''),[accepted,setAccepted]=useState(false),[error,setError]=useState('');
 const pkg=state.settings.packages.find(p=>p.id===packageId)??state.settings.packages[0];
 const photography=photo?state.settings.photography:undefined;
 const total=pkg.price+(photography?.price??0),deposit=Math.round(total*state.settings.depositRate/100);
 const copy=proposalCopy(lead);
 const slots=demoSlots(state);
 const split=slot.split('T');
 const details={package:pkg,photography,date:split[0],time:split[1],location,deposit};
 function go(next:string){moved.current=true;setError('');setStep(next);window.scrollTo(0,0);}
 function review(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(!demoEmail(email)||!contact.trim()||!location.trim()||!slots.some(s=>slotKey(s)===slot)){
   setError('Enter synthetic contact details, a .example email and an available filming slot.');return;
  }
  reviewSnapshot.current={details,rate:state.settings.depositRate};
  setSigner('');setAccepted(false);go('agreement');
 }
 function accept(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const snapshot=reviewSnapshot.current;
  if(!accepted||!signer.trim()||!snapshot)return;
  const next:DemoOrder={...snapshot.details,token,leadId:lead.id,client:lead.business,contact:contact.trim(),email:normalizeEmail(email),depositRate:snapshot.rate,
   agreement:{status:'Demo accepted',version:agreementVersion,signer:signer.trim(),acceptedAt:new Date().toISOString(),terms:agreementTerms(snapshot.details)},status:'Ready'};
  update(s=>s.orders?.[token]?.status==='Succeeded'?s:{...s,orders:{...s.orders,[token]:next}});
  go('checkout');
 }
 if(order?.status==='Succeeded')return <div className="client-narrow">
  <GlassPanel className="content-panel checkout-panel"><span className="metric-icon green"><CheckCircle2 size={20}/></span><h1>Demo booking recorded</h1><p>The booking for {order.client} is saved in this browser. {order.deposit>0?money(order.deposit)+' was recorded as a simulated deposit.':'This booking has no demo deposit.'}</p>
  <p>{date(order.date)} at {order.time} · Europe/London</p><div className="form-actions"><GlassButton to="/portal/access" state={{email:order.email}}>{state.accounts?.includes(order.email)?'Access your existing account':'Create your account'}</GlassButton></div>
  </GlassPanel></div>;
 const checkoutTotal=order?order.package.price+(order.photography?.price??0):total;
 return <>
 <div className="client-hero studio-feature"><div><small>Personalised proposal</small><h1>{lead.business}</h1><p>{copy.introduction}</p></div><Clapperboard size={30} aria-hidden="true"/></div>
 {step==='proposal'&&<>
 <section className="client-section"><h2>Three video concepts</h2><div className="concept-grid">{copy.concepts.map((concept,i)=><GlassPanel key={i} className="content-panel"><span className="metric-icon coral"><Film size={17}/></span><h3>Concept {i+1}</h3><p>{concept}</p></GlassPanel>)}</div></section>
 <PackagePicker packageId={packageId} setPackage={setPackage} photo={photo} setPhoto={setPhoto}/>
 <GlassPanel className="content-panel client-order-bar"><PriceSummary total={total} deposit={deposit} rate={state.settings.depositRate}/><GlassButton tone="primary" onClick={()=>go('booking')}>Choose your filming date <ArrowRight size={16}/></GlassButton></GlassPanel>
 </>}
 {step==='booking'&&<div className="client-split"><GlassPanel className="content-panel"><h2>Filming and contact details</h2><p className="muted">Sample slots in Europe/London. Use synthetic contact and address details.</p>
 <form onSubmit={review}>
 <Field label="Package"><select value={packageId} onChange={e=>setPackage(e.target.value)}>{state.settings.packages.map(p=><option key={p.id} value={p.id}>{p.name} · {money(p.price)}</option>)}</select></Field>
 <label className="check-label"><input type="checkbox" checked={photo} onChange={e=>setPhoto(e.target.checked)}/> Add {state.settings.photography.quantity} photos · {money(state.settings.photography.price)}</label>
 <Field label="Demo filming slot"><select required value={slot} onChange={e=>setSlot(e.target.value)}><option value="">Choose a date and time</option>{slots.map(s=><option key={slotKey(s)} value={slotKey(s)}>{date(s.date,{weekday:'short',day:'numeric',month:'short'})} · {s.time}</option>)}</select></Field>
 {!slots.length&&<p className="notice">No demo slots are available.</p>}
 <Field label="Contact name"><input required value={contact} onChange={e=>setContact(e.target.value)} placeholder="Alex Demo" autoComplete="off"/></Field>
 <Field label="Demo email"><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="alex@studio.example" autoComplete="off"/></Field>
 <Field label="Filming address"><textarea required value={location} onChange={e=>setLocation(e.target.value)} placeholder="10 Example Lane, Bristol"/></Field>
 {error&&<p role="alert" className="notice error">{error}</p>}
 <div className="form-actions"><GlassButton type="button" onClick={()=>go('proposal')}>Back to proposal</GlassButton><GlassButton tone="primary">Review order and agreement</GlassButton></div>
 </form></GlassPanel><GlassPanel className="content-panel"><h2>Order summary</h2><PackageDetails pkg={pkg}/><PriceSummary total={total} deposit={deposit} rate={state.settings.depositRate}/></GlassPanel></div>}
 {step==='agreement'&&<GlassPanel className="content-panel client-narrow"><h2>Review order and agreement</h2><p className="muted">Agreement version {agreementVersion} · contact {contact} ({normalizeEmail(email)})</p>
 {reviewSnapshot.current&&<><PriceSummary total={reviewSnapshot.current.details.package.price+(reviewSnapshot.current.details.photography?.price??0)} deposit={reviewSnapshot.current.details.deposit} rate={reviewSnapshot.current.rate}/>
 <AgreementList terms={agreementTerms(reviewSnapshot.current.details)}/></>}
 <form onSubmit={accept}><Field label="Typed name"><input required value={signer} onChange={e=>setSigner(e.target.value)} autoComplete="off"/></Field>
 <label className="check-label"><input required type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/> I accept this demo agreement and the order details above.</label>
 <div className="form-actions"><GlassButton type="button" onClick={()=>go('booking')}>Edit order</GlassButton><GlassButton tone="primary">Continue to demo checkout</GlassButton></div></form>
 </GlassPanel>}
 {step==='checkout'&&order&&<GlassPanel className="content-panel client-narrow checkout-panel"><h2>Demo checkout</h2>
 <p>No card details are needed. Choose an outcome to test this order.</p><PriceSummary total={checkoutTotal} deposit={order.deposit} rate={order.depositRate}/>
 <p role="status" className="notice">{order.status==='Ready'?'Ready for simulation.':order.status==='Failed'?'Demo payment failed or the slot is unavailable. No payment was recorded.':order.status==='Cancelled'?'Demo payment cancelled. No payment was recorded.':'Demo payment pending. No payment has been recorded.'}</p>
 <div className="checkout-options">{([['Succeeded','Simulate success'],['Failed','Simulate failure'],['Cancelled','Simulate cancellation'],['Pending','Simulate pending']] as [CheckoutStatus,string][]).map(([status,label])=><GlassButton key={status} tone={status==='Succeeded'?'primary':'secondary'} onClick={()=>update(s=>settleOrder(s,token,status))}>{label}</GlassButton>)}</div>
 <button className="text-button" onClick={()=>go('booking')}>Edit booking details</button>
 </GlassPanel>}
 </>;
}
function PackagePicker({packageId,setPackage,photo,setPhoto}:{packageId:string;setPackage:(v:string)=>void;photo:boolean;setPhoto:(v:boolean)=>void}){
 const {state}=useConsole();
 return <section className="client-section"><h2>Choose a production package</h2><div className="package-grid">{state.settings.packages.map(pkg=><GlassPanel key={pkg.id} className={'content-panel package-card '+(pkg.id===packageId?'selected':'')}><label className="package-choice"><input type="radio" name="package" checked={pkg.id===packageId} onChange={()=>setPackage(pkg.id)}/><span><strong>{pkg.name}</strong><b>{money(pkg.price,true)}</b></span></label><PackageDetails pkg={pkg}/></GlassPanel>)}</div>
 <label className="photo-option"><input type="checkbox" checked={photo} onChange={e=>setPhoto(e.target.checked)}/><span><strong>Add photography</strong><small>{state.settings.photography.quantity} edited photos · draft demo price</small></span><strong>{money(state.settings.photography.price,true)}</strong></label></section>;
}
export function PriceSummary({total,deposit,rate}:{total:number;deposit:number;rate:number}){
 return <div><dl className="price-summary"><div><dt>Demo total</dt><dd>{money(total)}</dd></div><div><dt>Deposit ({rate}%)</dt><dd>{money(deposit)}</dd></div><div><dt>Outstanding balance</dt><dd>{money(total-deposit)}</dd></div></dl><p className="muted">Before any applicable VAT. Balance due on the filming day before filming starts.</p></div>;
}
export function AgreementList({terms}:{terms:string[]}){
 return <ul className="agreement-terms">{terms.map(term=><li key={term}>{term}</li>)}</ul>;
}
