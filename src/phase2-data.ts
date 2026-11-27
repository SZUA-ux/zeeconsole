import { activity, bookingTotal, date, demoDeliverables, jobMoney, localToday, money, normalizeEmail, offsetDay, type Booking, type CheckoutStatus, type ClientMessage, type DemoOrder, type Lead, type State } from './data';

export const agreementVersion = 'ZC-DEMO-1';
export const slotKey = (slot:{date:string;time:string}) => slot.date+'T'+slot.time;
export function demoSlots(state:State) {
 return [3,5,7,10,12,14,17,21].flatMap(days=>['09:30','14:00'].map(time=>({date:offsetDay(days),time})))
  .filter(slot=>!state.jobs.some(job=>job.stage!=='Delivered'&&job.date===slot.date));
}
export function proposalCopy(lead:Lead) {
 const lines=lead.strategy.split('\n').flatMap(line=>{
  const match=line.match(/^\s*[1-3][.)]\s+(.+)/);
  return match?[match[1].trim()]:[];
 });
 return {
  introduction:lead.proposal?.introduction??('An initial video proposal for '+lead.business+'. '+(lead.evidence[0]?.observation??'We can refine the ideas together once we have more context about your business.')),
  concepts:lead.proposal?.concepts??(lines.length>=3?lines.slice(0,3):[
   'First impressions · Introduce '+lead.business+' with a short walk-through of the space.',
   'One question answered · Explain what a customer can expect from '+(lead.services?'one of your services':'a first visit')+'.',
   'Behind the scenes · Show one detail of the process, filmed with permission.',
  ]),
 };
}
export function agreementTerms(order:Pick<DemoOrder,'package'|'photography'|'date'|'time'|'location'|'deposit'>) {
 const pkg=order.package, total=pkg.price+(order.photography?.price??0);
 return [
  'Package: '+pkg.name+' · '+money(pkg.price)+'. '+pkg.deliverables+'. '+pkg.scope+'.',
  'Format: '+pkg.format+' · '+pkg.videoLength+' · '+pkg.revisions+' consolidated revision round(s).',
  'Filming: '+date(order.date,{day:'numeric',month:'long',year:'numeric'})+' at '+order.time+' (Europe/London), '+order.location+'. '+pkg.allowance+'. '+pkg.travel,
  'Delivery estimate: '+pkg.turnaround+'.',
  ...(order.photography?['Photography: '+order.photography.quantity+' photos · '+money(order.photography.price)+'.']:[]),
  'Total '+money(total)+' · Deposit '+money(order.deposit)+' · Remaining balance '+money(total-order.deposit)+', due on the filming day before filming starts. '+pkg.vat+'.',
  'This is a synthetic demo agreement and acceptance. No identity verification or real payment takes place.',
 ];
}
export function settleOrder(state:State,token:string,status:CheckoutStatus):State {
 const order=state.orders?.[token];
 if(!order||order.status==='Succeeded')return state;
 if(status!=='Succeeded')return {...state,orders:{...state.orders,[token]:{...order,status}}};
 if(!demoSlots(state).some(slot=>slotKey(slot)===slotKey(order))){
  return {...state,orders:{...state.orders,[token]:{...order,status:'Failed'}}};
 }
 const id=crypto.randomUUID();
 const job:Booking={
  id,leadId:order.leadId,client:order.client,package:order.package,stage:'Booked',
  date:order.date,time:order.time,location:order.location,estimate:'',notes:'',brief:'',
  created:localToday(),deposit:order.deposit,agreement:order.agreement,
  payments:order.deposit>0?[{id:'deposit-'+id,type:'Deposit',amount:order.deposit,date:localToday(),status:'Recorded'}]:[],
  deliverables:demoDeliverables('Booked'),activity:[activity('Client demo checkout completed')],
  project:{token,email:order.email,contact:order.contact,photography:order.photography,messages:[],published:[],round:0,reviews:[]},
 };
 if(order.photography)job.deliverables.push({title:order.photography.quantity+' edited photos',status:'Planned'});
 return {...state,jobs:[job,...state.jobs],orders:{...state.orders,[token]:{...order,status,bookingId:id}},
  leads:state.leads.map(lead=>lead.id===order.leadId?{...lead,stage:'Booked',next:'Review client brief',proposal:lead.proposal&&{...lead.proposal,status:'Accepted'},activity:[...lead.activity,activity('Client demo booking created')]}:lead)};
}
export function updateProject(state:State,id:string,change:(job:Booking)=>Booking):State {
 return {...state,jobs:state.jobs.map(job=>job.id===id&&job.project?change(job):job)};
}
export function appendClientMessage(state:State,id:string,from:ClientMessage['from'],input:string):State {
 const body=input.trim();
 if(!body)return state;
 const message:ClientMessage={id:crypto.randomUUID(),from,body,at:new Date().toISOString()};
 return updateProject(state,id,job=>({...job,project:{...job.project!,messages:[...job.project!.messages,message]},activity:[...job.activity,activity(from==='client'?'Client portal message received':'Studio reply shared in client portal')]}));
}
export function settleBalance(state:State,id:string):State {
 return updateProject(state,id,job=>{
  const amount=jobMoney(job).outstanding;
  if(!amount)return job;
  return {...job,payments:[...job.payments,{id:crypto.randomUUID(),type:'Balance',amount,date:localToday(),status:'Recorded'}],activity:[...job.activity,activity('Client demo balance payment recorded')]};
 });
}
export const demoEmail = (value:string) => /^[^\s@]+@(?:[^\s@]+\.)+example$/i.test(normalizeEmail(value));
export function ownsDemoProject(state:State,email:string,job:Booking) {
 return Boolean(job.project?.email===email&&state.accounts?.includes(email));
}
export const balanceTerms = (job:Booking) => ({total:bookingTotal(job),paid:job.payments.filter(p=>p.type==='Deposit'&&p.status==='Recorded').reduce((sum,p)=>sum+p.amount,0),outstanding:jobMoney(job).outstanding});
