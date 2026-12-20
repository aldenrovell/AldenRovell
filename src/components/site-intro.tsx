'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import styles from './site-intro.module.css';

const KEY='alden-rovell-intro-v2';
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
    timer=window.setTimeout(finish,4500);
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
  return <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Alden Rovell introduction">
    <div className={styles.backdrop} aria-hidden="true"/>
    <div className={styles.frame} aria-hidden="true"/>
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.logoHalo}/>
      <div className={styles.logoStage}><Image src="/brand/primary-logo.png" alt="" width={520} height={173} priority className={styles.logo}/></div>
    </div>
    <div className={styles.sceneBrand} aria-hidden="true">
      <div className={styles.brand}>{['Alden','Rovell'].map((word,i)=><span className={styles.word} key={word}>{word.split('').map((letter,j)=><span className={styles.brandInner} key={j} style={{animationDelay:(2.25+(i*5+j)*.045)+'s'}}>{letter}</span>)}</span>)}</div>
      <p className={styles.brandSub}>The Curated Collection</p>
    </div>
    <button type="button" ref={button} className={styles.skip} onClick={()=>dismiss.current()}>Skip intro</button>
  </div>;
}
