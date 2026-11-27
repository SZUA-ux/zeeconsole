import { GlassButton } from './spatial';
import { useState } from 'react';
import Papa from 'papaparse';
import { Download, FileUp, Upload, Check } from 'lucide-react';
import { activity, blankLead, normalizeEmail, type Lead } from './data';
import { Field, SpatialSheet } from './ui';

const fields = {
 business:['Business name','business','company','company name'],
 website:['Website','url','domain','website url'],
 email:['Email','email address'],
 industry:['Industry','sector'],
 city:['City','location','town'],
 contact:['Contact name','contact','name'],
 socials:['Social URLs','socials','social media','social url','instagram'],
 notes:['Notes','note'],
} as const;
type Key=keyof typeof fields;
const keys=Object.keys(fields) as Key[];
export const validEmail=(email:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export function safeUrl(input:string) {
 try {const url=new URL(/^[a-z][a-z\d+.-]*:/i.test(input)?input:'https://'+input);if(['http:','https:'].includes(url.protocol)&&url.hostname.includes('.')&&!url.username&&!url.password)return url;} catch { /* Invalid URLs remain plain text. */ }
 return undefined;
}
const domain=(value:string)=>safeUrl(value)?.hostname.toLowerCase().replace(/^www\./,'')||'';
const conflicts=(a:Lead,b:Lead)=>Boolean(normalizeEmail(a.email)&&normalizeEmail(a.email)===normalizeEmail(b.email)||domain(a.website)&&domain(a.website)===domain(b.website));
export function downloadCsv(filename:string,columns:string[],rows:(string|number)[][]) {
 const csv=Papa.unparse({fields:columns,data:rows},{escapeFormulae:/^[\s\uFEFF]*[=+\-@\t\r\n]/});
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
 const link=document.createElement('a');link.href=url;link.download=filename;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function Importer({leads,commit,close}:{leads:Lead[];commit:(leads:Lead[])=>void;close:()=>void}){
 const [data,setData]=useState<string[][]>([]),[mapping,setMapping]=useState<Partial<Record<Key,number>>>({}),[errors,setErrors]=useState<Papa.ParseError[]>([]),[fileError,setFileError]=useState(''),[choice,setChoice]=useState(''),[summary,setSummary]=useState('');
 const headers=data[0]??[];
 const candidates:Lead[]=[];
 const reviewed=data.slice(1).map((row,i)=>{
   const lead=blankLead('preview-'+i);
   for(const key of keys)lead[key]=(row[mapping[key]??-1]??'').trim();
   const errorsHere=errors.filter(e=>e.row===i+1).map(e=>e.message);
   if(row.length!==headers.length)errorsHere.push('Column count differs from header');
   if(!lead.business)errorsHere.push('Business name is required');
   if(lead.email&&!validEmail(lead.email))errorsHere.push('Invalid email address');
   if(lead.website&&!safeUrl(lead.website))errorsHere.push('Invalid website URL');
   if(lead.socials&&lead.socials.split(/[,;\s]+/).some(v=>!safeUrl(v)))errorsHere.push('Invalid social URL');
   const duplicate=!errorsHere.length&&(leads.some(l=>conflicts(lead,l))||candidates.some(l=>conflicts(lead,l)));
   if(!errorsHere.length)candidates.push(lead);
   return {lead,errors:errorsHere,duplicate};
 });
 const invalid=reviewed.filter(row=>row.errors.length).length, duplicates=reviewed.filter(row=>row.duplicate).length;
 const accepted=reviewed.filter(row=>!row.errors.length&&(!row.duplicate||choice==='keep'));
 return <SpatialSheet wide title="Import leads from CSV" close={close}>
 {summary?<div className="import-finished"><span className="metric-icon green"><Check size={19}/></span><p role="status">{summary}</p><GlassButton tone="primary" onClick={close}>Done</GlassButton></div>:<>
 <p className="muted">Import synthetic demo records only. Map the fields, review validation and decide how to handle any matches.</p>
 <div className="import-tools"><label className="file-select"><FileUp size={17}/> Choose CSV file<input aria-label="Choose CSV file" type="file" accept=".csv,text/csv" onChange={async e=>{
 const file=e.target.files?.[0];if(!file)return;
 setData([]);setFileError('');setErrors([]);setChoice('');
 if(!/\.csv$/i.test(file.name)||file.size>2_000_000){setFileError('Choose a CSV file smaller than 2 MB.');return;}
 try {
 const result=Papa.parse<string[]>((await file.text()).replace(/^\uFEFF/,''),{skipEmptyLines:'greedy'});
 if(result.data.length<2||result.data.length>1001){setFileError('Include a header and between 1 and 1,000 rows.');return;}
 if(result.errors.some(err=>err.row===0&&err.type==='Quotes')){setFileError('The CSV header contains an unclosed quote.');return;}
 setErrors(result.errors);setData(result.data);
 setMapping(Object.fromEntries(keys.map(key=>[key,result.data[0].findIndex(cell=>fields[key].some(alias=>alias.toLowerCase()===cell.trim().toLowerCase().replace(/_/g,' ')))])));
 }catch{setFileError('The file could not be read.');}
 }}/></label><GlassButton tone="secondary" onClick={()=>downloadCsv('z-console-sample.csv',keys.map(key=>fields[key][0]),[['Marsh & Reed Café','https://marshreed.example','hello@marshreed.example','Hospitality','Bristol','Alex Lane','','Menu, events and seasonal specials'],['Fieldwork Dental','https://fieldworkdental.example','hannah@fieldworkdental.example','Dentistry','Bristol','Hannah Price','','Intentional duplicate for review'],['Broken Email Example','','bad-email','Interiors','Bath','','','Intentional validation error']])}><Download size={16}/> Download sample</GlassButton></div>
 {fileError&&<p role="alert" className="notice error">{fileError}</p>}
 {headers.length>0&&<><h3>Map columns</h3><div className="form-grid import-map">{keys.map(key=><Field key={key} label={fields[key][0]}><select value={mapping[key]??-1} onChange={e=>{setChoice('');setMapping({...mapping,[key]:Number(e.target.value)});}}><option value={-1}>Ignore column</option>{headers.map((header,i)=><option value={i} key={i}>{header||'Unnamed column '+(i+1)}</option>)}</select></Field>)}</div>
 <h3>Preview and validation</h3><p className="muted">{reviewed.length} rows · {duplicates} duplicates · {invalid} invalid</p><div className="table-scroll import-preview"><table><thead><tr><th>Row</th><th>Business</th><th>Email</th><th>Validation</th></tr></thead><tbody>{reviewed.map((row,i)=><tr key={i}><td>{i+2}</td><td><details className="import-row-details"><summary>{row.lead.business||'Unknown business'}</summary><dl>{keys.filter(k=>k!=='business'&&k!=='email'&&(mapping[k]??-1)>=0).map(k=><div key={k}><dt>{fields[k][0]}</dt><dd>{row.lead[k]||'Unknown'}</dd></div>)}</dl></details></td><td>{row.lead.email||'Unknown'}</td><td>{row.errors.join('. ')||(row.duplicate?'Matches domain or email':'Ready')}</td></tr>)}</tbody></table></div>
 {duplicates>0&&<Field label="How should duplicate matches be handled?"><select value={choice} onChange={e=>setChoice(e.target.value)}><option value="">Choose how to proceed</option><option value="skip">Skip matches</option><option value="keep">Create separate lead records</option></select></Field>}
 <div className="form-actions"><GlassButton tone="secondary" onClick={close}>Cancel</GlassButton><GlassButton tone="primary" disabled={!accepted.length||duplicates>0&&!choice} onClick={()=>{commit(accepted.map(({lead})=>({...lead,id:crypto.randomUUID(),activity:[activity('Imported from demo CSV')]})));setSummary(accepted.length+' imported · '+(choice==='skip'?duplicates:0)+' duplicates skipped · '+invalid+' invalid rows skipped');}}><Upload size={16}/> Import {accepted.length} {accepted.length===1?'lead':'leads'}</GlassButton></div></>}
 </>}
 </SpatialSheet>;
}
