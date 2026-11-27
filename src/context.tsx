import { createContext, useContext } from 'react';
import type { Booking, Lead, State } from './data';
interface Store { state:State; update:(change:(s:State)=>State)=>void; patchLead:(id:string,patch:Partial<Lead>)=>void; patchJob:(id:string,patch:Partial<Booking>)=>void; notify:(message:string)=>void; refresh:()=>Promise<void>; reset:()=>void; }
export const Context=createContext<Store|null>(null);
export function useConsole(){const context=useContext(Context);if(!context)throw new Error('Console store unavailable');return context;}
