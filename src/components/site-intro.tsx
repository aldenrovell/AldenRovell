'use client';

import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import styles from './site-intro.module.css';

const INTRO_SESSION_KEY='alden-rovell-intro-v1';
type Phase='logo'|'brand'|'fading'|'done';

export function SiteIntro(){
  const [phase,setPhase]=useState<Phase>('done');
  const skipRef=useRef<HTMLButtonElement>(null);
  const active=phase!=='done';
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    try{if(window.sessionStorage.getItem(INTRO_SESSION_KEY)||window.localStorage.getItem('alden-rovell-motion-v1')==='off')return;}catch{}
    if(media.matches)return;
    let timers:number[]=[];
    let finished=false;
    const clear=()=>{timers.forEach(id=>window.clearTimeout(id));timers=[];};
    const later=(fn:()=>void,ms:number)=>timers.push(window.setTimeout(fn,ms));
    const finish=()=>{if(finished)return;finished=true;clear();setPhase('done');try{window.sessionStorage.setItem(INTRO_SESSION_KEY,'1');}catch{}};
    const skip=()=>{if(finished)return;clear();setPhase('fading');later(finish,500);};
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')skip();};
    const onMotion=()=>{if(media.matches)finish();};
    setPhase('logo');
    later(()=>setPhase('brand'),1500);
    later(()=>setPhase('fading'),2500);
    later(finish,3000);
    window.addEventListener('keydown',onKey);
    media.addEventListener('change',onMotion);
    const button=skipRef;
    const onSkip=()=>skip();
    // The button is mounted after the initial effect; delegate within the overlay.
    const onClick=(event:MouseEvent)=>{if(button.current&&event.target instanceof Node&&button.current.contains(event.target))onSkip();};
    document.addEventListener('click',onClick);
    return ()=>{clear();window.removeEventListener('keydown',onKey);media.removeEventListener('change',onMotion);document.removeEventListener('click',onClick);};
  },[]);
  useEffect(()=>{
    if(!active)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previous;};
  },[active]);
  if(!active)return null;
  return <div className={phase==='fading'?styles.overlay+' '+styles.fading:styles.overlay} data-phase={phase}>
    <div className={styles.scene+(phase==='logo'?' '+styles.sceneOn:'')} aria-hidden={phase!=='logo'}>
      <div className={styles.logoHalo}/>
      <Image src="/brand/primary-logo.png" alt="Alden Rovell" width={520} height={173} priority className={styles.logo}/>
    </div>
    <div className={styles.scene+' '+styles.sceneBrand+(phase!=='logo'?' '+styles.sceneOn:'')} aria-hidden={phase==='logo'}>
      <div className={styles.brandStage}>
        <div className={styles.brand}><span className={phase!=='logo'?styles.brandInner:''}>Alden Rovell</span></div>
        <p className={phase!=='logo'?styles.brandSub:''}>The Curated Collection</p>
      </div>
    </div>
    <button type="button" ref={skipRef} className={styles.skip}>Skip intro</button>
  </div>;
}
