'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {Truck,RefreshCcw,CreditCard} from 'lucide-react';
import styles from './site-intro.module.css';

const INTRO_SESSION_KEY='alden-rovell-intro-v1';
const FADE_OUT_MS=500;
const LOGO_SRC='/brand/primary-logo.png';

const SHOWCASE=[
 {src:'/products/p01/p01-01-hero.webp',label:'Massagers'},
 {src:'/products/p02/p02-01-hero.webp',label:'Jewellery'},
 {src:'/products/p05/grey-black-hero.webp',label:'Footwear'},
 {src:'/products/couple-watch-set/red.webp',label:'Watches'}
];

type Phase='logo'|'brand'|'products'|'benefits'|'fading'|'done';

export function SiteIntro(){
  const [phase,setPhase]=useState<Phase>('logo');
  const phaseRef=useRef<Phase>('logo');
  const timersRef=useRef<number[]>([]);
  const skipRef=useRef<()=>void>(()=>{});
  const reducedRef=useRef(false);
  const seenRef=useRef(false);
  const lastSceneRef=useRef<Phase>('logo');

  const setPhaseSafe=useCallback((next:Phase)=>{
    phaseRef.current=next;
    setPhase(next);
  },[
  ]);

  const clearTimers=useCallback(()=>{
    timersRef.current.forEach((id)=>window.clearTimeout(id));
    timersRef.current=[];
  },[
  ]);

  const skip=useCallback(()=>{
    if(phaseRef.current==='done')return;
    clearTimers();
    setPhaseSafe('fading');
    timersRef.current.push(window.setTimeout(()=>setPhaseSafe('done'),450));
  },[clearTimers,setPhaseSafe]);

  skipRef.current=skip;

  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>{reducedRef.current=media.matches;};
    update();
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[
  ]);

  useEffect(()=>{
    let cancelled=false;
    const later=(callback:()=>void,ms:number)=>{
      const id=window.setTimeout(()=>{
        if(cancelled)return;
        callback();
      },ms);
      timersRef.current.push(id);
    };
    const run=()=>{
      let seen=false;
      try{seen=window.sessionStorage.getItem(INTRO_SESSION_KEY)!==null;}catch{}
      seenRef.current=seen;
      if(reducedRef.current||seen){
        clearTimers();
        setPhaseSafe('done');
        return;
      }
      later(()=>setPhaseSafe('brand'),1500);
      later(()=>setPhaseSafe('products'),2500);
      later(()=>setPhaseSafe('benefits'),4500);
      later(()=>setPhaseSafe('fading'),5500);
      later(()=>setPhaseSafe('done'),5500+FADE_OUT_MS);
    };
    run();
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape')skipRef.current();
    };
    window.addEventListener('keydown',onKey);
    return ()=>{
      cancelled=true;
      timersRef.current.forEach((id)=>window.clearTimeout(id));
      timersRef.current=[];
      window.removeEventListener('keydown',onKey);
    };
  },[
  ]);

  useEffect(()=>{
    if(phase==='done'){
      try{window.sessionStorage.setItem(INTRO_SESSION_KEY,'1');}catch{}
    }
  },[phase]);

  useEffect(()=>{
    if(phase==='done')return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previous;};
  },[phase]);

  useEffect(()=>{
    skipRef.current=skip;
  });

  if(phase==='done')return null;

  const fading=phase==='fading';
  if(phase==='logo'||phase==='brand'||phase==='products'||phase==='benefits')lastSceneRef.current=phase;
  const scenePhase=phase==='fading'?lastSceneRef.current:phase;
  const logoActive=scenePhase==='logo';
  const brandActive=scenePhase==='brand';
  const productsActive=scenePhase==='products';
  const benefitsActive=scenePhase==='benefits';

  return (
    <div className={fading?`${styles.overlay} ${styles.fading}`:styles.overlay} data-phase={phase}>
      <div className={logoActive?`${styles.scene} ${styles.sceneOn}`:styles.scene} data-scene="logo">
        {logoActive&&(
          <>
            <div className={styles.logoHalo}/>
            <Image src={LOGO_SRC} alt="Alden Rovell" width={520} height={173} priority className={styles.logo}/>
          </>
        )}
      </div>
      <div className={brandActive?`${styles.scene} ${styles.sceneBrand} ${styles.sceneOn}`:`${styles.scene} ${styles.sceneBrand}`} data-scene="brand">
        {brandActive&&(
          <div className={styles.brandStage}>
            <h1 className={styles.brand}><span className={styles.brandInner}>Alden Rovell</span></h1>
            <p className={styles.brandSub}>The Curated Collection</p>
          </div>
        )}
      </div>
      <div className={productsActive?`${styles.scene} ${styles.sceneProducts} ${styles.sceneOn}`:`${styles.scene} ${styles.sceneProducts}`} data-scene="products">
        {productsActive&&(
          <div className={styles.showcase}>
            {SHOWCASE.map((item)=>(
              <div className={styles.showcaseItem} key={item.src}>
                <div className={styles.showcaseFrame}>
                  <Image src={item.src} alt={`${item.label} — Alden Rovell`} fill className={styles.showcaseImg}/>
                </div>
                <span className={styles.showcaseLabel}>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className={benefitsActive?`${styles.scene} ${styles.sceneBenefits} ${styles.sceneOn}`:`${styles.scene} ${styles.sceneBenefits}`} data-scene="benefits">
        {benefitsActive&&(
          <div className={styles.benefits}>
            <div className={styles.benefit}>
              <span className={styles.benefitIcon}><Truck size={22}/></span>
              <div className={styles.benefitCopy}>
                <strong>Delivery across Pakistan</strong>
                <p>Rs. 199 for one item · Free delivery for two or more items.</p>
              </div>
            </div>
            <div className={styles.benefit}>
              <span className={styles.benefitIcon}><RefreshCcw size={22}/></span>
              <div className={styles.benefitCopy}>
                <strong>7-day returns</strong>
                <p>For eligible return requests.</p>
              </div>
            </div>
            <div className={styles.benefit}>
              <span className={styles.benefitIcon}><CreditCard size={22}/></span>
              <div className={styles.benefitCopy}>
                <strong>Cash on Delivery</strong>
                <p>Place your order and pay when it arrives.</p>
              </div>
            </div>
          </div>
        )}
      </div>
      <button type="button" className={styles.skip} onClick={skip}>Skip intro</button>
    </div>
  );
}
