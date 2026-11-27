import { ProposalPage } from './proposal';
import { ClientRouteFocus, DemoAccess, Portal, resetDemoClientSession } from './portal';
import { SpatialShell, GlassSidebar, GlassButton } from './spatial';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarDays, ChevronDown, ChevronRight, CircleHelp, Ellipsis, Inbox as InboxIcon, LayoutGrid, Settings as SettingsIcon, TrendingUp, UsersRound } from 'lucide-react';
import { LazyMotion, domAnimation } from 'motion/react';
import '@fontsource-variable/inter';
import './style.css';
import './client.css';
import { Context, useConsole } from './context';
import { demoRepository, type Booking, type Lead, type State } from './data';
import { Overview, Revenue } from './overview';
import { LeadDetail, LeadList } from './leads';
import { Inbox } from './inbox';
import { Jobs, JobDetail } from './jobs';
import { Settings } from './settings';
import { Empty, SpatialSheet } from './ui';

const nav=[
 {to:'/',name:'Overview',icon:LayoutGrid},
 {to:'/leads',name:'Leads',icon:UsersRound},
 {to:'/inbox',name:'Inbox',icon:InboxIcon},
 {to:'/jobs',name:'Jobs',icon:CalendarDays},
 {to:'/revenue',name:'Revenue',icon:TrendingUp},
 {to:'/settings',name:'Settings',icon:SettingsIcon}
];
function App(){
 const [state,setState]=useState(demoRepository.read),[toast,setToast]=useState(''),[version,setVersion]=useState(0),[storageError,setStorageError]=useState(false);
 const toastTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const currentState=useRef(state);
 const replace=useCallback((next:State)=>{currentState.current=next;setState(next);},[]);
 const update=useCallback((change:(s:State)=>State)=>{
  const commit=()=>{
   let current=currentState.current;
   try{current=demoRepository.readSaved()??current;}catch{/* Preserve the usable in-memory demo. */}
   const next=change(current);
   try{demoRepository.write(next);setStorageError(false);}catch{setStorageError(true);}
   replace(next);
  };
  if(navigator.locks)void navigator.locks.request('z-console-demo-state',commit);else commit();
 },[replace]);
 const patchLead=useCallback((id:string,patch:Partial<Lead>)=>update(s=>({...s,leads:s.leads.map(l=>l.id===id?{...l,...patch}:l)})),[update]);
 const patchJob=useCallback((id:string,patch:Partial<Booking>)=>update(s=>({...s,jobs:s.jobs.map(j=>j.id===id?{...j,...patch}:j)})),[update]);
 const notify=useCallback((message:string)=>{clearTimeout(toastTimer.current);setToast(message);toastTimer.current=setTimeout(()=>setToast(''),3200);},[]);

 useEffect(()=>{
  const initialize=()=>{try{const saved=demoRepository.readSaved();if(saved)replace(saved);else demoRepository.write(currentState.current);}catch{setStorageError(true);}};
  if(navigator.locks)void navigator.locks.request('z-console-demo-state',initialize);else initialize();
 },[replace]);
 useEffect(()=>{function sync(event:StorageEvent){if(event.key==='z-console-v1')replace(demoRepository.read());}window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[replace]);
 useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
 const refresh=useCallback(async()=>{await new Promise(resolve=>setTimeout(resolve,280));const saved=demoRepository.readSaved();if(saved)replace(saved);},[replace]);
 return <Context.Provider value={{state,update,patchLead,patchJob,notify,refresh,reset:()=>{resetDemoClientSession();update(()=>demoRepository.reset());setVersion(n=>n+1);notify('Demo reset');}}}><BrowserRouter><Routes key={version}><Route path="/proposal/:token" element={<><ClientRouteFocus/><ProposalPage/></>}/><Route path="/portal/access" element={<><ClientRouteFocus/><DemoAccess/></>}/><Route path="/portal/:id/:tab?" element={<><ClientRouteFocus/><Portal/></>}/><Route path="/portal" element={<><ClientRouteFocus/><DemoAccess/></>}/><Route path="*" element={<Shell/>}/></Routes></BrowserRouter>{storageError&&<div className="storage-error" role="alert">Browser storage is unavailable. Changes may be lost on refresh.</div>}<div className={toast?'toast':'toast hidden'} role="status">{toast}</div></Context.Provider>;
}
function SidebarLink({item,count,mobile=false}:{item:typeof nav[number];count:number;mobile?:boolean}){
 return <NavLink to={item.to} end={item.to==='/'} className={mobile?'mobile-link':'nav-link'}><item.icon size={18}/><span>{item.name}</span>{item.to==='/inbox'&&count>0&&!mobile&&<span className="nav-count" aria-label={count+' unread'}>{count}</span>}</NavLink>;
}
function Shell(){
 const location=useLocation(),{state}=useConsole();
 const [more,setMore]=useState(false),[help,setHelp]=useState(false);
 const segment='/'+(location.pathname.split('/')[1]||'');
 const label=nav.find(item=>item.to===segment)?.name||'Workspace';
 const unread=state.threads.filter(t=>t.unread).length;
 const main=useRef<HTMLElement>(null), previousPath=useRef(location.pathname);
 useEffect(()=>{window.scrollTo(0,0);if(previousPath.current!==location.pathname){main.current?.focus({preventScroll:true});previousPath.current=location.pathname;}document.title=label+' · Z Console';},[location.pathname,label]);
 return <SpatialShell>
 <a className="skip-link" href="#main">Skip to content</a>
 <GlassSidebar><Link to="/" className="brand" aria-label="Z Console overview"><span className="brandmark">Z</span><span><strong>Z Console</strong><small>Studio operations</small></span></Link>
 <div className="side-navigation"><span className="nav-label">WORKSPACE</span><nav aria-label="Workspace">{nav.map(item=><SidebarLink item={item} count={unread} key={item.to}/>)}</nav></div>
 <div className="sidebar-bottom"><button className="nav-link support" onClick={()=>setHelp(true)}><CircleHelp size={17}/><span>About this demo</span></button><div className="sidebar-divider"/><div className="workspace-id"><span className="workspace-icon">S</span><span><strong>Studio workspace</strong><small>Operator console</small></span></div></div></GlassSidebar>
 <div className="workspace"><header className="topbar"><div className="breadcrumbs"><Link to="/">Workspace</Link><ChevronRight size={14}/><span>{label}</span></div><Link className="mobile-brand" to="/"><span className="brandmark">Z</span><strong>Z Console</strong></Link><div className="top-actions"><button className="demo-pill" onClick={()=>setHelp(true)}><i/> Demo mode <ChevronDown size={13}/></button></div></header>
 <main id="main" tabIndex={-1} ref={main} className="main"><Routes><Route path="/" element={<Overview/>}/><Route path="/leads" element={<LeadList/>}/><Route path="/leads/:id/:tab?" element={<LeadDetail/>}/><Route path="/inbox/:id?" element={<Inbox/>}/><Route path="/jobs" element={<Jobs/>}/><Route path="/jobs/:id" element={<JobDetail/>}/><Route path="/revenue" element={<Revenue/>}/><Route path="/settings" element={<Settings/>}/><Route path="*" element={<Empty>Page unavailable. <Link to="/">Return to overview</Link></Empty>}/></Routes></main></div>
 <nav className="mobile-nav" aria-label="Mobile workspace">{nav.slice(0,4).map(item=><SidebarLink item={item} key={item.to} mobile count={unread}/>)}<button className={'mobile-link '+(['/revenue','/settings'].includes(segment)?'active':'')} aria-expanded={more} onClick={()=>setMore(true)}><Ellipsis size={19}/> More</button></nav>
 {more&&<SpatialSheet title="More workspace pages" close={()=>setMore(false)}><div className="more-list">{nav.slice(4).map(item=><Link className="secondary" to={item.to} key={item.to} onClick={()=>setMore(false)}><item.icon size={18}/>{item.name}<ChevronRight size={16}/></Link>)}</div></SpatialSheet>}
 {help&&<SpatialSheet title="Z Console demo" close={()=>setHelp(false)}><p>Synthetic records are stored in this browser. Outreach, agreement acceptance and payment outcomes are simulated.</p><p className="muted">Mailbox, payment, AI and availability providers are disconnected. You can restore the fixtures in Settings.</p><div className="form-actions"><GlassButton tone="primary" onClick={()=>setHelp(false)}>Done</GlassButton></div></SpatialSheet>}
 </SpatialShell>;
}
createRoot(document.getElementById('root')!).render(<LazyMotion features={domAnimation} strict><App/></LazyMotion>);
