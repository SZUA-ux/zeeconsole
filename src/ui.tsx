import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode, type TouchEvent } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as motion from 'motion/react-m';
import { ArrowDown, ArrowRight, ChevronDown, CircleAlert, RefreshCw, X, Zap } from 'lucide-react';
import { date, money } from './data';
import { GlassButton, GlassPanel } from './spatial';

const motionTokens={feedback:0.12,reveal:0.55,spring:{type:'spring',stiffness:360,damping:34,mass:0.7} as const};

export function SpatialSheet({title,children,close,wide=false}:{title:string;children:ReactNode;close:()=>void;wide?:boolean}) {
 const ref=useRef<HTMLDialogElement>(null), labelId=useId();
 const [leaving,setLeaving]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const reduced=useReducedMotion();
 useEffect(()=>{
  const dialog=ref.current;
  const focused=document.activeElement as HTMLElement|null;
  dialog?.showModal();
  return ()=>{clearTimeout(timer.current);dialog?.close();focused?.focus();};
 },[]);
 function dismiss(){
  if(leaving)return;
  if(reduced){close();return;}
  setLeaving(true);
  timer.current=setTimeout(close,180);
 }
 return <dialog ref={ref} aria-labelledby={labelId} className={wide?'modal wide':'modal'} data-leaving={leaving} onCancel={e=>{e.preventDefault();dismiss();}} onClick={e=>{if(e.target===e.currentTarget) dismiss();}}>
   <div className="modal-content" inert={leaving}><div className="section-head"><h2 id={labelId}>{title}</h2><GlassButton aria-label="Close" tone="icon-button" onClick={dismiss}><X size={19}/></GlassButton></div>{children}</div>
 </dialog>;
}
export function IOSSwitch({label,checked,change,detail}:{label:string;checked:boolean;change:(v:boolean)=>void;detail?:string}) {
 const detailsId=useId();
 return <div className="switch-row"><div><strong>{label}</strong>{detail&&<small id={detailsId}>{detail}</small>}</div><button type="button" role="switch" aria-label={label} aria-describedby={detail?detailsId:undefined} aria-checked={checked} onClick={()=>change(!checked)} className="switch"><span/></button><span className="switch-state" aria-hidden="true">{checked?'On':'Off'}</span></div>;
}
export function UsageCard({used=7,limit=25,unit='research credits',status='ready',retry}:{used?:number;limit?:number;unit?:string;status?:'ready'|'loading'|'error';retry?:()=>void}) {
 const [expanded,setExpanded]=useState(false), detailsId=useId();
 return <GlassPanel className="usage"><div className="usage-heading"><div className="usage-top"><span className="metric-icon coral"><Zap size={17}/></span><div><h2>Research usage</h2><small>Sample allowance · Demo</small></div></div><GlassButton tone="icon-button" className="usage-toggle" aria-label="Usage details" aria-expanded={expanded} aria-controls={detailsId} onClick={()=>setExpanded(!expanded)}><ChevronDown size={16}/></GlassButton></div>
 {status==='loading'?<p role="status">Loading sample usage…</p>:status==='error'?<p role="alert"><CircleAlert size={14}/> Usage unavailable {retry&&<button onClick={retry}>Retry</button>}</p>:<><div className="usage-value"><strong>{used}</strong><span> / {limit} {unit}</span><small>{Math.max(0,limit-used)} remaining</small></div><progress aria-label={unit+' used'} value={used} max={Math.max(1,limit)}/></>}
 <div id={detailsId} className="usage-details" data-expanded={expanded} inert={!expanded}><div><p>This allowance uses sample credits. Research tools are disconnected and usage here does not incur charges.</p></div></div>
 </GlassPanel>;
}
export function RefreshList({refresh,children}:{refresh:()=>Promise<void>;children:ReactNode}) {
 const [pull,setPull]=useState(0),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0),[error,setError]=useState(false);
 const gesture=useRef<{x:number;y:number;distance:number}|null>(null),pending=useRef(false);
 const reduced=useReducedMotion();
 async function run(){if(pending.current)return;pending.current=true;setBusy(true);setError(false);setPull(0);try{await refresh();setRevision(n=>n+1);}catch{setError(true);}finally{pending.current=false;setBusy(false);}}
 function start(e:TouchEvent<HTMLDivElement>){if(!pending.current&&e.touches.length===1&&e.currentTarget.scrollTop===0&&window.scrollY===0){const touch=e.touches[0];gesture.current={x:touch.clientX,y:touch.clientY,distance:0};}}
 function move(e:TouchEvent<HTMLDivElement>){const g=gesture.current,t=e.touches[0];if(!g||!t)return; const y=t.clientY-g.y; if(y<0||Math.abs(t.clientX-g.x)>y){gesture.current=null;setPull(0);return;} g.distance=Math.min(68,Math.sqrt(y)*5);setPull(g.distance);}
 return <div className="refresh"><div className="refresh-toolbar"><span role="status">{busy?'Refreshing…':error?'Refresh failed. Try again.':revision?'List refreshed':''}</span><button className="text-button" disabled={busy} onClick={()=>void run()}><RefreshCw size={15}/> Refresh</button></div>
 <div className="refresh-viewport" onTouchStart={start} onTouchMove={move} onTouchCancel={()=>{gesture.current=null;setPull(0);}} onTouchEnd={()=>{if((gesture.current?.distance??0)>=52)void run();gesture.current=null;setPull(0);}}>
 <div className="pull-indicator" data-pulling={!busy&&pull>0} data-ready={pull>=52} style={{height:busy?46:pull}} aria-hidden="true">{busy?<span className="refresh-bloom"><RefreshCw className="spinning" size={19}/></span>:pull>10?<ArrowDown size={17}/>:null}</div>
 <AnimatePresence initial={false} mode="wait"><motion.div key={revision} initial={{opacity:reduced?1:0.65,y:reduced?0:3}} animate={{opacity:1,y:0}} exit={{opacity:reduced?1:0.65}} transition={reduced?{duration:0}:{opacity:{duration:motionTokens.feedback},y:motionTokens.spring}}>{children}</motion.div></AnimatePresence></div></div>;
}
export interface ChartPoint { day:string; value:number; }
export function RevenueChart({points,period,change,heading='Cash collected',subtitle='Recorded demo payments over time'}:{points:ChartPoint[];period:string;change:(v:string)=>void;heading?:string;subtitle?:string}) {
 const [selected,setSelected]=useState<number|null>(null),[table,setTable]=useState(false);
 const reduced=useReducedMotion();
 const max=Math.max(40000,Math.ceil(Math.max(...points.map(p=>p.value))/40000)*40000);
 const x=(i:number)=>i*600/Math.max(1,points.length-1), y=(p:ChartPoint)=>142-p.value/max*132;
 const line=points.reduce((d,p,i)=>i===0?'M 0 '+y(p):d+' C '+(x(i-1)+x(i))/2+' '+y(points[i-1])+', '+(x(i-1)+x(i))/2+' '+y(p)+', '+x(i)+' '+y(p),'');
 const signature=points.map(p=>p.day+':'+p.value).join(',');
 const active=selected===null?undefined:points[selected];
 const clipId='reveal-'+heading.replace(/[^a-z]/gi,'').toLowerCase();
 return <GlassPanel className="revenue-chart"><div className="section-head"><div><h2>{heading}</h2><p>{subtitle}</p></div><label className="chart-select"><select aria-label="Chart period" value={period} onChange={e=>{setSelected(null);change(e.target.value);}}><option value="30">Last 30 days</option><option value="14">Last 14 days</option><option value="7">Last 7 days</option><option value="all">All time</option></select><ChevronDown size={14}/></label></div>
 <div className="plot"><div className="plot-axis">{[1,.75,.5,.25,0].map(t=><span key={t}>{money(max*t,true)}</span>)}</div><div className="plot-main">
 <svg aria-hidden="true" viewBox="0 0 600 148" preserveAspectRatio="none">
 <defs><linearGradient id={clipId+'-gradient'} x1="0%" x2="0%" y1="0%" y2="100%"><stop stopColor="#df694c" stopOpacity=".33"/><stop offset="1" stopColor="#f7c4ae" stopOpacity=".05"/></linearGradient><clipPath id={clipId}><motion.rect key={signature} initial={{width:reduced?600:0}} animate={{width:600}} transition={{duration:reduced?0:motionTokens.reveal,ease:[.25,.7,.25,1]}} x="0" y="0" height="148"/></clipPath></defs>
 {[10,43,76,109,142].map(n=><line key={n} x1="0" x2="600" y1={n} y2={n} className="chart-gridline" strokeDasharray={n===142?'':'4 4'}/>)}
 <g clipPath={'url(#'+clipId+')'}><path d={line+' L 600 142 L 0 142 Z'} fill={'url(#'+clipId+'-gradient)'}/><path d={line} fill="none" stroke="#a83c29" strokeWidth="2.25" vectorEffect="non-scaling-stroke"/></g>
 {active&&selected!==null&&<><line x1={x(selected)} x2={x(selected)} y1="10" y2="142" stroke="#ab502f" strokeDasharray="4 4"/><circle cx={x(selected)} cy={y(active)} r="4" fill="#ab502f"/></>}
 </svg>
 <div className="scrubber" onPointerMove={e=>{const box=e.currentTarget.getBoundingClientRect();setSelected(Math.max(0,Math.min(points.length-1,Math.round((e.clientX-box.left)/box.width*(points.length-1)))));}} onPointerLeave={()=>setSelected(null)}>
 <input aria-label="Scrub cash collected by date" aria-valuetext={active?date(active.day)+', '+money(active.value):undefined} type="range" min="0" max={points.length-1} value={selected??0} onChange={e=>setSelected(Number(e.target.value))} onFocus={()=>setSelected(0)} onBlur={()=>setSelected(null)}/>
 </div>{active&&selected!==null&&<div className="chart-tooltip" style={{left:Math.max(15,Math.min(85,x(selected)/6))+'%'}}><strong>{money(active.value)}</strong><small>{date(active.day)}</small></div>}
 <div className="plot-dates">{points.filter((_,i)=>i===0||i===points.length-1||i===Math.round((points.length-1)/3)||i===Math.round((points.length-1)*2/3)).map(p=><span key={p.day}>{date(p.day)}</span>)}</div></div></div>
 <div className="chart-footer"><span><i/> Recorded cash · before refunds</span><button className="text-button" aria-expanded={table} onClick={()=>setTable(!table)}>{table?'Hide data':'View data'} <ArrowRight size={13}/></button></div>
 {table&&<div className="table-scroll"><table><caption>Recorded demo cash by London date</caption><thead><tr><th scope="col">Date</th><th scope="col">Cash collected</th></tr></thead><tbody>{points.map(p=><tr key={p.day}><td>{date(p.day)}</td><td>{money(p.value)}</td></tr>)}</tbody></table></div>}</GlassPanel>;
}
export function Field({label,children}:{label:string;children:ReactElement<{ 'aria-labelledby'?:string }>}){const id=useId();return <label className="field"><span id={id}>{label}</span>{cloneElement(children,{'aria-labelledby':id})}</label>;}
export function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>;}
