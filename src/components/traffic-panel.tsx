'use client';
import {useEffect,useState} from 'react';
type Totals={views:number;visits:number;cart:number;checkout:number;orders:number};
type Report={today:Totals;week:Totals;started:string|null};
const tiles=[['Page views','views'],['Estimated visits','visits'],['Visits with add to cart','cart'],['Visits reaching checkout','checkout'],['Order requests','orders']] as const;
export function TrafficPanel({token}:{token:string}){
 const [report,setReport]=useState<Report|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[range,setRange]=useState<'today'|'week'>('week');
 useEffect(()=>{
  const ac=new AbortController();setFailed(false);setReport(null);
  fetch('/api/admin/traffic',{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:ac.signal}).then(async r=>{if(!r.ok)throw new Error();setReport(await r.json());}).catch(()=>{if(!ac.signal.aborted)setFailed(true);});
  return()=>ac.abort();
 },[token,retry]);
 return <div className="cp-card"><div className="cp-card-title"><div><span className="cp-eyebrow">STORE PERFORMANCE</span><h1>Website Traffic</h1><p>Storefront totals in Pakistan time. No customer identity is included.</p></div><button onClick={()=>setRetry(n=>n+1)}>Refresh</button></div>
 <div aria-label="Traffic date range"><button aria-pressed={range==='today'} onClick={()=>setRange('today')}>Today</button>{' '}<button aria-pressed={range==='week'} onClick={()=>setRange('week')}>Last 7 days</button></div>
 {failed?<p role="alert">Traffic data unavailable. Try Refresh.</p>:!report?<p role="status">Loading website traffic…</p>:<><div className="ar-d1-admin-kpi">{tiles.map(([label,k])=><section key={k} className="ar-d1-admin-panel"><p>{label}</p><strong>{report[range][k].toLocaleString('en-PK')}</strong></section>)}</div><p>{report.started?'Traffic data starts '+report.started+'.':'No tracked visits yet.'} A visit is estimated after 30 minutes of inactivity; repeat cart and checkout activity in the same visit counts once. Order requests are counted separately from saved orders.</p></>}
 </div>;
}
