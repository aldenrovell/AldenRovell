type Details=Record<string,unknown>;
export function retainedProductOptions(incoming:Details, prior:unknown):Details{
 const old=prior&&typeof prior==='object'&&!Array.isArray(prior)?prior as Details:{};
 const preserved:Details={};
 for(const key of ['colors','sizes','variants'] as const){
  const value=incoming[key]!==undefined?incoming[key]:old[key];
  if(Array.isArray(value))preserved[key]=value;
 }
 const pack=incoming.packSize!==undefined?incoming.packSize:old.packSize;
 if(pack===3)preserved.packSize=3;
 return preserved;
}
