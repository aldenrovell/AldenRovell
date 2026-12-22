export const trafficBits={view:1,visit:2,cart:4,checkout:8} as const;
const key='ar-traffic-local-v1';
const idle=30*60*1000;
export function nextTraffic(previous:{at:number;bits:number}|null,event:1|4|8,now:number){
 const valid=previous&&Number.isFinite(previous.at)&&previous.at<=now&&now-previous.at<idle;
 const bits=valid?previous.bits:0;
 const newVisit=valid?0:trafficBits.visit;
 const send=(event===1||!(bits&event)?event:0)|newVisit;
 return {state:{at:now,bits:bits|event},send};
}
export function trackTraffic(event:1|4|8){
 if(typeof window==='undefined'||location.pathname.startsWith('/admin')||navigator.doNotTrack==='1'||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl)return;
 try{
  const raw=JSON.parse(localStorage.getItem(key)||'null') as {at:number;bits:number}|null;
  const {state,send}=nextTraffic(raw,event,Date.now());
  localStorage.setItem(key,JSON.stringify(state));
  if(send)void fetch('/api/traffic',{method:'POST',headers:{'Content-Type':'text/plain'},body:String(send),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 }catch{}
}
