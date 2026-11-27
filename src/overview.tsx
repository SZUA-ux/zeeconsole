import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarDays, Clapperboard, CircleDollarSign, Clock3, FileUp, Mail, Search, UsersRound, Wallet } from 'lucide-react';
import { date, money, offsetDay, today, totals, type State } from './data';
import { useConsole } from './context';
import { CoralFeaturePanel, GlassButton, GlassPanel } from './spatial';
import { RevenueChart, UsageCard } from './ui';
export const periodStart=(period:string)=>period==='all'?'':offsetDay(1-Number(period));
export function chartPoints(state:State,period:string){
 const earliest=state.jobs.flatMap(j=>j.payments.map(p=>p.date)).sort()[0];
 const start=period==='all'?(earliest&&earliest<offsetDay(-29)?earliest:offsetDay(-29)):periodStart(period);
 const values=new Map<string,number>();
 for(const job of state.jobs)for(const p of job.payments)if(p.status==='Recorded'&&p.type!=='Refund')values.set(p.date,(values.get(p.date)??0)+p.amount);
 const days=Math.round((Date.parse(today)-Date.parse(start))/86400000);
 const step=Math.max(1,Math.ceil(days/100));
 return Array.from({length:Math.ceil(days/step)+1},(_,i)=>{
  const day=offsetDay(Math.min(0,-days+i*step));
  let value=0;
  for(const [key,amount] of values)if(key<=day&&key>=start&&key>offsetDay(-days+(i-1)*step))value+=amount;
  return {day,value};
 });
}
export function Metric({name,value,description,icon,tone}:{name:string;value:string|number;description:string;icon:ReactNode;tone:string}){
 return <GlassPanel as="article" className="metric"><div className="metric-top"><span className={'metric-icon '+tone}>{icon}</span><span>{name}</span></div><strong>{value}</strong><small>{description}</small></GlassPanel>;
}
export function Overview(){
 const {state}=useConsole();
 const [period,setPeriod]=useState('30');
 const actionLeads=state.leads.filter(l=>l.next&&!['Booked','Closed'].includes(l.stage));
 const shoots=state.jobs.filter(j=>j.date>=today&&j.stage!=='Delivered').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const financials=totals(state.jobs);
 const actionIcons=[Search,CalendarDays,Mail,UsersRound];
 const inProduction=state.jobs.filter(j=>['Preparing','Filming','Editing','Client review'].includes(j.stage));
 const completed=state.jobs.filter(j=>j.stage==='Delivered');
 const scheduled=state.jobs.filter(j=>j.stage==='Booked');
 const groups=[{label:'Booked',jobs:scheduled,tone:'booked'},{label:'In progress',jobs:inProduction,tone:'working'},{label:'Delivered',jobs:completed,tone:'delivered'}];
 const weekEnd=offsetDay(6);
 const weekShoots=shoots.filter(j=>j.date<=weekEnd);
 const actionPath=(lead:typeof actionLeads[number])=>lead.stage==='Interested'&&state.threads.some(t=>t.leadId===lead.id)?'/inbox/'+lead.id:'/leads/'+lead.id+(lead.stage==='Draft ready'?'/messages':'');
 return <div className="overview-layout">
 <div className="page-head dashboard-head"><div><div className="date-kicker"><CalendarDays size={13}/>{date(today,{weekday:'long',day:'numeric',month:'long'})}</div><h1>Studio overview</h1></div><GlassButton to="/leads?import=1" tone="primary"><FileUp size={16}/> Import leads <ArrowUpRight size={14}/></GlassButton></div>
 <div className="overview-top">
  <CoralFeaturePanel>
   <div className="feature-heading"><div><h2 id="studio-week">Your studio this week</h2><p>{date(today)} – {date(weekEnd)} · {weekShoots.length} {weekShoots.length===1?'shoot':'shoots'} in the next 7 days</p></div><Clapperboard size={23} aria-hidden="true"/></div>
   <div className="feature-body">
    <div className="feature-actions"><h3>Up next</h3>{actionLeads.length===0?<p>You’re up to date.</p>:actionLeads.slice(0,2).map(lead=><Link key={lead.id} to={actionPath(lead)}><span><strong>{lead.next}</strong><small>{lead.business}</small></span><ArrowUpRight size={15}/></Link>)}</div>
    <div className="feature-production"><h3>Production pipeline</h3>
     {state.jobs.length>0&&<div className="pipeline-meter" aria-hidden="true">{groups.filter(g=>g.jobs.length>0).map(g=><span key={g.tone} className={g.tone} style={{flex:g.jobs.length}}/>)}</div>}
     <div className="pipeline-labels">{groups.map(g=><div key={g.tone}><span><i className={g.tone}/>{g.label}</span><strong>{g.jobs.length}</strong></div>)}</div>
     <Link to="/jobs" className="feature-link">Open production <ArrowRight size={13}/></Link>
    </div>
   </div>
  </CoralFeaturePanel>
  <GlassPanel className="shoots"><div className="section-head"><div><h2>Upcoming shoots</h2><p>Filming calendar · London time</p></div><GlassButton to="/jobs?view=calendar" tone="icon-button" aria-label="Open filming calendar"><CalendarDays size={17}/></GlassButton></div>
  {shoots.length===0?<p className="muted">No upcoming shoots.</p>:shoots.slice(0,3).map((job,i)=><Link to={'/jobs/'+job.id} className="shoot-row" key={job.id}><span className={'calendar-tile '+(i===0?'next':'')}><small>{date(job.date,{month:'short'})}</small><strong>{Number(job.date.slice(8))}</strong></span><span className="shoot-info"><strong>{job.client}</strong><small><Clock3 size={12}/>{job.time} · {job.location.split(', ').at(-1)}</small></span><ArrowUpRight size={15} className="row-arrow"/></Link>)}
  </GlassPanel>
 </div>
 <div className="metrics-grid overview-metrics">
 <Metric name="Leads awaiting action" value={actionLeads.length} description="Active pipeline" icon={<UsersRound size={17}/>} tone="coral"/>
 <Metric name="Upcoming shoots" value={shoots.length} description={shoots[0]?'Next shoot '+date(shoots[0].date):'No shoots scheduled'} icon={<CalendarDays size={17}/>} tone="sand"/>
 <Metric name="Cash collected" value={money(financials.collected,true)} description="Recorded payments · all time" icon={<ArrowDownLeft size={17}/>} tone="green"/>
 <Metric name="Outstanding balance" value={money(financials.outstanding,true)} description="Across current demo bookings" icon={<Wallet size={17}/>} tone="rose"/>
 </div>
 <div className="overview-bottom">
 <RevenueChart points={chartPoints(state,period)} period={period} change={setPeriod}/>
 <div className="overview-companion">
  <GlassPanel className="actions"><div className="section-head"><h2>Action queue</h2><Link className="text-button" to="/leads">All leads <ArrowRight size={14}/></Link></div>
  {actionLeads.length===0?<p className="muted">You’re up to date.</p>:actionLeads.slice(actionLeads.length>2?2:0,6).map((lead,i)=>{const Icon=actionIcons[i];return <Link key={lead.id} className="action-row" to={actionPath(lead)}><span className={'metric-icon '+['sand','coral','green','rose'][i]}><Icon size={15}/></span><span><strong>{lead.next}</strong><small>{lead.business}</small></span><ArrowRight size={15} className="row-arrow"/></Link>;})}</GlassPanel>
  <UsageCard/>
 </div>
 </div>
 </div>;
}
export function Revenue(){
 const {state}=useConsole();
 const [period,setPeriod]=useState('30');
 const value=totals(state.jobs,periodStart(period),today);
 return <><div className="page-head"><div><h1>Revenue</h1><p>Bookings, recorded payments and balances in GBP.</p></div></div>
 <div className="metrics-grid">
 <Metric name="Contracted value" value={money(value.contracted,true)} description="Bookings created during the period" icon={<CalendarDays size={18}/>} tone="sand"/>
 <Metric name="Cash collected" value={money(value.collected,true)} description="Recorded deposits and balances" icon={<ArrowDownLeft size={18}/>} tone="green"/>
 <Metric name="Refunds" value={money(value.refunds,true)} description="Recorded refunds during the period" icon={<CircleDollarSign size={18}/>} tone="coral"/>
 <Metric name="Outstanding balance" value={money(value.outstanding,true)} description="All bookings as of the period end" icon={<Wallet size={18}/>} tone="rose"/>
 </div>
 <RevenueChart points={chartPoints(state,period)} period={period} change={setPeriod}/>
 <RevenueDetail period={period}/></>;
}
import { jobMoney } from './data';
import { downloadCsv } from './importer';
function RevenueDetail({period}:{period:string}){
 const {state}=useConsole();
 const rows=state.jobs.filter(j=>j.created<=today).map(j=>{
  const periodTotals=totals([j],periodStart(period),today);
  return {job:j,contracted:periodTotals.contracted,collected:periodTotals.collected,refunds:periodTotals.refunds,outstanding:jobMoney({...j,payments:j.payments.filter(p=>p.date<=today)}).outstanding};
 });
 return <GlassPanel className="ledger"><div className="section-head"><div><h2>Booking reconciliation</h2><p>Period activity and balances as of {date(today)}.</p></div><GlassButton tone="secondary" onClick={()=>downloadCsv('z-console-revenue.csv',['Client','Booking ID','Contracted (pence)','Cash (pence)','Refunds (pence)','Outstanding (pence)'],rows.map(r=>[r.job.client,r.job.id,r.contracted,r.collected,r.refunds,r.outstanding]))}>Export CSV</GlassButton></div>
 <div className="table-scroll"><table><thead><tr><th>Client</th><th>Contracted</th><th>Cash</th><th>Refunds</th><th>Outstanding</th></tr></thead><tbody>{rows.map(r=><tr key={r.job.id}><td><Link to={'/jobs/'+r.job.id}>{r.job.client}</Link></td><td>{money(r.contracted)}</td><td>{money(r.collected)}</td><td>{money(r.refunds)}</td><td>{money(r.outstanding)}</td></tr>)}</tbody></table></div></GlassPanel>;
}
