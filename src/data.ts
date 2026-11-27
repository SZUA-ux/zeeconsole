export const brand = { publicName: '', legalEntity: '', email: '', phone: '', logo: '' };
export const zone = 'Europe/London';
export const money = (pence: number, compact = false) => new Intl.NumberFormat('en-GB', { style:'currency', currency:'GBP', maximumFractionDigits: compact && pence % 100 === 0 ? 0 : 2 }).format(pence / 100);
export const date = (iso: string, options: Intl.DateTimeFormatOptions = {day:'numeric',month:'short'}) => iso ? new Intl.DateTimeFormat('en-GB',{...options,timeZone:zone}).format(new Date(iso.length === 10 ? iso+'T12:00:00Z' : iso)) : 'Unknown';
export function localToday() { return new Intl.DateTimeFormat('sv-SE',{timeZone:zone,dateStyle:'short'}).format(new Date()); }
export const today = localToday();
export function offsetDay(days: number) { const d = new Date(today+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10); }
export const leadStages = ['New lead','Researching','Draft ready','Contacted','Interested','Proposal accepted','Booked','Closed'] as const;
export const jobStages = ['Booked','Preparing','Filming','Editing','Client review','Delivered'] as const;
export interface ResearchEvidence { url:string; observation:string; recordedAt:string; }
export interface Proposal { token:string; status:'Draft'|'Accepted'; introduction?:string; concepts?:string[]; }
export interface ActivityEvent { id:string; text:string; at:string; }
export interface Lead { id:string; business:string; website:string; email:string; industry:string; city:string; contact:string; socials:string; notes:string; services:string; evidence:ResearchEvidence[]; reviewedAt:string; stage:typeof leadStages[number]; next:string; lastContact:string; strategy:string; subject:string; body:string; proposal?:Proposal; activity:ActivityEvent[]; }
export interface PackageSnapshot { id:string; name:string; price:number; deliverables:string; maxHours:number; allowance:string; videoLength:string; format:string; revisions:number; turnaround:string; travel:string; vat:string; scope:string; internalNote:string; }
export interface EmailMessage { id:string; direction:'in'|'out'; subject:string; body:string; at:string; recipient?:string; }
export interface EmailThread { leadId:string; messages:EmailMessage[]; unread:boolean; replyDraft:string; followUpQueued:boolean; }
export interface Payment { id:string; amount:number; date:string; type:'Deposit'|'Balance'|'Refund'; status:'Recorded'|'Failed'; }
export interface Agreement { status:'Pending'|'Demo accepted'; version:string; signer?:string; acceptedAt?:string; terms?:string[]; }
export interface ClientMessage { id:string; from:'client'|'studio'; body:string; at:string; }
export interface DeliveryReview { round:number; decision:'Approved'|'Revision requested'; notes:string; at:string; }
export interface ClientProject {
 token:string; email:string; contact:string; photography?:{price:number;quantity:number};
 questionnaire?:{goal:string;topics:string;onsite:string};
 messages:ClientMessage[]; published:number[]; round:number; reviews:DeliveryReview[];
}
export type CheckoutStatus='Ready'|'Pending'|'Failed'|'Cancelled'|'Succeeded';
export interface DemoOrder {
 token:string; leadId:string; client:string; contact:string; email:string; location:string;
 date:string; time:string; package:PackageSnapshot; photography?:{price:number;quantity:number};
 deposit:number; depositRate:number; agreement:Agreement; status:CheckoutStatus; bookingId?:string;
}

export interface Deliverable { title:string; status:'Planned'|'Ready'; }
export interface Booking { id:string; leadId:string; client:string; package:PackageSnapshot; stage:typeof jobStages[number]; date:string; time:string; location:string; estimate:string; notes:string; brief:string; deposit:number; agreement:Agreement; payments:Payment[]; deliverables:Deliverable[]; activity:ActivityEvent[]; created:string; project?:ClientProject; }
export interface State { orders?:Record<string,DemoOrder>; accounts?:string[]; leads:Lead[]; jobs:Booking[]; threads:EmailThread[]; suppression:string[]; settings:{brand:typeof brand; packages:PackageSnapshot[]; depositRate:number; photography:{price:number; quantity:number}; followUpPreference:boolean}; }
const defaults = {maxHours:4, videoLength:'30–60 seconds (demo)',format:'9:16 vertical',turnaround:'10 working days (demo)',travel:'One location by default. Travel by agreement.',vat:'VAT treatment unconfirmed'};
export const packages:PackageSnapshot[] = [
  {...defaults,id:'monthly',name:'Monthly Content',price:49900,allowance:'3–4 hours',deliverables:'Four professionally filmed vertical videos for weekly posting',revisions:1,scope:'Professional lighting and sound, topic preparation, editing and captions',internalNote:'Review margin at the full four-hour filming allowance.'},
  {...defaults,id:'signature',name:'Signature Production',price:99900,allowance:'Up to 4 hours',deliverables:'Four scripted and directed cinematic videos',revisions:2,scope:'Planned lighting with softboxes and reflectors, colour work, sound and branded graphics',internalNote:''},
];
export function activity(text:string):ActivityEvent {return {id:crypto.randomUUID(),text,at:new Date().toISOString()};}
export function blankLead(id = crypto.randomUUID() as string):Lead {return { id,business:'',website:'',email:'',industry:'',city:'',contact:'',socials:'',notes:'',services:'',evidence:[],reviewedAt:'',stage:'New lead',next:'Review imported details',lastContact:'',strategy:'',subject:'',body:'',activity:[] }; }
const records = [
 ['Fieldwork Dental','Dentistry','Bristol','Hannah Price','Interested','Reply to Hannah’s question','General dentistry and patient consultations','The demo services page introduces the consultation process.'],
 ['Forma Aesthetics','Aesthetics','Bath','Maya Ellis','Draft ready','Review the first email draft','Skin consultations and facial treatments','The demo services page describes a skin consultation.'],
 ['The Juniper Room','Hospitality','Bristol','Ellie Cole','New lead','Review website and add evidence','Seasonal dining and private events',''],
 ['Still House Studio','Interiors','London','Milo Grant','Proposal accepted','Create a demo booking','Residential interiors and design consultations','The demo portfolio is organised around completed rooms.'],
 ['Hearth & Grain','Hospitality','Bath','Sam Reed','Booked','Confirm shoot details','Bakery and seasonal café menu','The demo menu highlights seasonal bakes.'],
 ['Oakwell Dental','Dentistry','Oxford','Priya Shah','Booked','Check production progress','Preventive dentistry','The demo practice page introduces preventive care.'],
 ['Kindred Interiors','Interiors','Bristol','Jo Bell','Booked','Prepare review notes','Interior styling','The demo portfolio groups projects by room type.'],
 ['Aster Skin Studio','Aesthetics','Cheltenham','Lena Ward','Booked','Check final balance','Skincare consultations','The demo site lists an introductory appointment.'],
 ['Pollen House','Hospitality','Frome','Iris Lowe','Researching','Add a research note','Neighbourhood restaurant',''],
 ['Cove Dental Rooms','Dentistry','Bath','Noah Hunt','Closed','Contact suppressed','Dental consultations',''],
 ['Northbank Spaces','Interiors','London','Ari Webb','Booked','Confirm shoot details','Interior design','The demo site features residential projects.'],
 ['Lumen Skin Clinic','Aesthetics','Bristol','Kit Cross','New lead','Verify contact details','',''],
] as const;
export function fixtures():State {
 const leads = records.map(([business,industry,city,contact,stage,next,services,observation],i):Lead=>{
   const domain = business.toLowerCase().replace(/[^a-z]/g,'')+'.example';
   const website = 'https://'+domain;
   return {...blankLead('lead-'+String(i+1)),business,industry,city,contact,stage,next,services,website,email:i===11?'':contact.split(' ')[0].toLowerCase()+'@'+domain,
      evidence:observation?[{url:website+'/services',observation,recordedAt:offsetDay(-2)}]:[],reviewedAt:observation?offsetDay(-2):'',lastContact:i===0||i===10?offsetDay(-2):'',
      subject:i===1?'Four short videos for Forma Aesthetics':'',body:i===1?'Hi Maya, your consultation page gave me an idea for a short four-video series explaining what clients can expect. Would you like to see an initial outline?':'',
      proposal:i===3?{token:crypto.randomUUID(),status:'Accepted'}:undefined,
      activity:[{id:'seed-'+i,text:'Synthetic demo record added',at:offsetDay(-6)}]};
 });
 const jobs = [
   [4,0,2,'Booked','09:30','Hearth & Grain, Bath','deposit'],
   [5,1,5,'Preparing','10:00','Oakwell Dental, Oxford','paid'],
   [6,1,-4,'Client review','13:00','Kindred Interiors, Bristol','paid'],
   [7,0,-12,'Delivered','11:00','Aster Skin Studio, Cheltenham','failed'],
   [10,1,9,'Booked','12:00','Northbank Spaces, London','none'],
 ] as const;
 return {leads,jobs:jobs.map(([i,p,days,stage,time,location,payment],j)=>{
  const snapshot = {...packages[p]}, deposit = Math.round(snapshot.price*.3);
  const offsets = [[-5,-5],[-11,-7],[-21,-13],[-27,-12],[-2,-2]];
  const [depositDay,balanceDay] = offsets[j];
  const payments:Payment[] = [];
  if(payment!=='none') payments.push({id:'deposit-'+j,amount:deposit,date:offsetDay(depositDay),type:'Deposit',status:'Recorded'});
  if(payment==='paid'||payment==='failed') payments.push({id:'balance-'+j,amount:snapshot.price-deposit,date:offsetDay(balanceDay),type:'Balance',status:payment==='paid'?'Recorded':'Failed'});
  if(j===2) payments.push({id:'refund-2',amount:2500,date:offsetDay(-3),type:'Refund',status:'Recorded'});
  return {id:'job-'+String(j+1),leadId:leads[i].id,client:leads[i].business,package:snapshot,stage,date:offsetDay(days),time,location,estimate:offsetDay(days+14),notes:'',brief:'Plan four short videos around the client’s services and filming location.',deposit,agreement:{status:j===4?'Pending':'Demo accepted',version:'demo-v1'},payments,deliverables:demoDeliverables(stage),activity:[],created:offsetDay(depositDay)};
 }),threads:[{leadId:'lead-1',unread:true,replyDraft:'',followUpQueued:false,messages:[
  {id:'message-1',direction:'out',subject:'A short video series for Fieldwork Dental',body:'Hi Hannah, your consultation page inspired an idea for four short videos covering what patients can expect on their first visit.',at:offsetDay(-2),recipient:leads[0].email},
  {id:'message-2',direction:'in',subject:'Re: A short video series for Fieldwork Dental',body:'Hi, thanks for the idea. We’re interested. Could you explain what we would need to have ready before a filming visit?',at:offsetDay(-1)}
 ]},{leadId:'lead-7',unread:false,replyDraft:'',followUpQueued:false,messages:[{id:'message-3',direction:'in',subject:'Review notes for the first cut',body:'Thanks for sharing the first cut. Could we hold on the kitchen detail for a little longer?',at:offsetDay(-2)}]}],suppression:[leads[9].email],settings:{brand:{...brand},packages:packages.map(p=>({...p})),depositRate:30,photography:{price:14900,quantity:10},followUpPreference:false}};
}
export const demoDeliverables = (stage:Booking['stage']) => Array.from({length:4},(_,i):Deliverable=>({title:'Vertical video '+(i+1),status:stage==='Delivered'?'Ready':'Planned'}));
export const normalizeEmail = (email:string) => email.trim().toLowerCase();
export const isSuppressed = (state:State,lead:Lead) => state.suppression.includes(normalizeEmail(lead.email));
export const demoRepository = {
 readSaved():State|undefined {const saved=localStorage.getItem('z-console-v1');return saved?JSON.parse(saved) as State:undefined;},
 read():State {try{return demoRepository.readSaved()??fixtures();}catch{return fixtures();}},
 write(state:State){localStorage.setItem('z-console-v1',JSON.stringify(state));},
 reset: fixtures
};
export const bookingTotal = (job:Booking) => job.package.price+(job.project?.photography?.price??0);
export function jobMoney(job:Booking) {
 const collected=job.payments.filter(p=>p.status==='Recorded'&&p.type!=='Refund').reduce((n,p)=>n+p.amount,0);
 const refunds=job.payments.filter(p=>p.status==='Recorded'&&p.type==='Refund').reduce((n,p)=>n+p.amount,0);
 return {collected,refunds,outstanding:Math.max(0,bookingTotal(job)-collected+refunds)};
}
export function totals(jobs:Booking[], start='', end='9999-12-31'){
 return jobs.reduce((sum,job)=>{
  const paid = jobMoney({...job,payments:job.payments.filter(p=>p.date>=start&&p.date<=end)});
  const asOf = jobMoney({...job,payments:job.payments.filter(p=>p.date<=end)});
  return {contracted:sum.contracted+(job.created>=start&&job.created<=end?bookingTotal(job):0),collected:sum.collected+paid.collected,refunds:sum.refunds+paid.refunds,outstanding:sum.outstanding+(job.created<=end?asOf.outstanding:0)};
 },{contracted:0,collected:0,refunds:0,outstanding:0});
}
