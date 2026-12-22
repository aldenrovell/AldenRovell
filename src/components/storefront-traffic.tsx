'use client';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
import {useCart} from './cart-provider';
import {trackTraffic} from '@/lib/traffic-client';
export function StorefrontTraffic(){
 const path=usePathname(),{count}=useCart(),seen=useRef<string|null>(null);
 useEffect(()=>{
  if(!path||path.startsWith('/admin'))return;
  if(seen.current!==path){seen.current=path;trackTraffic(1);}
  if(path==='/checkout'&&count>0)trackTraffic(8);
 },[path,count]);
 return null;
}
