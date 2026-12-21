'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import styles from './site-intro.module.css';

const KEY='alden-rovell-intro-v2';
const INTRO_MS=1300;
export function SiteIntro(){
  const [active,setActive]=useState(false);
  const [initialized,setInitialized]=useState(false);
  const dismiss=useRef<()=>void>(()=>{});
  const button=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    setInitialized(true);
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(media.matches)return;
    try{if(sessionStorage.getItem(KEY)||localStorage.getItem('alden-rovell-motion-v1')==='off')return;}catch{}
    const previous=document.activeElement;
    let ended=false;
    let timer=0;
    const finish=()=>{
      if(ended)return;
      ended=true;
      window.clearTimeout(timer);
      window.removeEventListener('keydown',key);
      media.removeEventListener('change',motion);
      setActive(false);
      if(previous instanceof HTMLElement && previous!==document.body)previous.focus({preventScroll:true});
      try{sessionStorage.setItem(KEY,'1');}catch{}
    };
    dismiss.current=finish;
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();finish();}else if(e.key==='Tab'){e.preventDefault();button.current?.focus();}};
    const motion=()=>{if(media.matches)finish();};
    setActive(true);
    timer=window.setTimeout(finish,INTRO_MS);
    window.addEventListener('keydown',key);
    media.addEventListener('change',motion);
    return ()=>{
      window.clearTimeout(timer);
      window.removeEventListener('keydown',key);
      media.removeEventListener('change',motion);

      dismiss.current=()=>{};
      if(previous instanceof HTMLElement && previous!==document.body)previous.focus({preventScroll:true});
    };
  },[]);
  useEffect(()=>{
    if(active){button.current?.focus({preventScroll:true});}
  },[active]);
  useEffect(()=>{
    if(!active)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previousOverflow;};
  },[active]);
  if(!active)return initialized ? <span hidden data-ar-intro-finished/> : null;
  return <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Alden Rovell introduction" style={{animationDuration:`${INTRO_MS}ms`}}>
    <Image src="/brand/primary-header.png" alt="" width={2116} height={442} unoptimized loading="eager" fetchPriority="high" className={styles.logo}/>
    <button type="button" ref={button} className={styles.skip} onClick={()=>dismiss.current()}>Skip intro</button>
  </div>;
}
