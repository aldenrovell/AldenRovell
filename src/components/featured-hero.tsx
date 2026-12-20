'use client';

import Image from 'next/image';
import Link from 'next/link';
import {ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

export type FeaturedSlide = {title:string;description:string;href:string;image:string;alt:string};
const ROTATION_MS = 6000;

export function FeaturedHero({slides}: {slides: FeaturedSlide[]}) {
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [hasChanged,setHasChanged]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [introDone,setIntroDone]=useState(false);
  const [motion,setMotion]=useState(false);
  const [visible,setVisible]=useState(false);
  const [foreground,setForeground]=useState(false);
  const root=useRef<HTMLElement>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const count=slides.length;
  const active=slides[index % count];
  const running=count>1&&introDone&&motion&&visible&&foreground&&!paused&&!hovered&&!focused;

  useEffect(()=>{
    const section=root.current;
    if(!section)return;
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>{
      setIntroDone(!!section.parentElement?.querySelector(':scope > [data-ar-intro-finished]'));
      setMotion(!preference.matches && document.documentElement.dataset.arMotion!=='off');
      setForeground(!document.hidden);
    };
    sync();
    const changes=new MutationObserver(sync);
    if(section.parentElement)changes.observe(section.parentElement,{childList:true});
    changes.observe(document.documentElement,{attributes:true,attributeFilter:['data-ar-motion']});
    const intersection=new IntersectionObserver(([entry])=>setVisible(!!entry?.isIntersecting),{threshold:.15});
    intersection.observe(section);
    document.addEventListener('visibilitychange',sync);
    preference.addEventListener('change',sync);
    return ()=>{
      changes.disconnect();intersection.disconnect();
      document.removeEventListener('visibilitychange',sync);
      preference.removeEventListener('change',sync);
    };
  },[]);
  useEffect(()=>{
    if(!running)return;
    const timer=window.setTimeout(()=>{setHasChanged(true);setIndex(i=>(i+1)%count);},ROTATION_MS);
    const prefetch=window.setTimeout(()=>{
      const next=new window.Image();
      next.src=slides[(index+1)%count].image;
    },1000);
    return ()=>{window.clearTimeout(timer);window.clearTimeout(prefetch);};
  },[running,index,count,slides]);

  function step(delta:number) {
    setPaused(true);
    setHasChanged(true);
    setIndex(i=>(i+delta+count)%count);
  }
  return <section ref={root} className="ar-d1-hero ar-ring-hero ar-featured-hero" aria-label="Featured products" aria-roledescription="carousel"
    data-autoplay={running?'on':'off'} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
    <div className="ar-d1-hero-shell">
      <div className="ar-d1-hero-copy">
        <span className="ar-d1-eyebrow">THE ALDEN ROVELL COLLECTION</span>
        <div className="ar-featured-words" key={active.href} data-enter={hasChanged}>
          <h1>{active.title}</h1>
          <p>{active.description}</p>
        </div>
        <div className="ar-luxe-hero-actions">
          <Link href={active.href} className="ar-d1-button">Shop this product <ArrowUpRight size={19}/></Link>
          <Link href="#ar-collections" className="ar-luxe-outline">Explore Categories</Link>
        </div>
        {count>1&&<div className="ar-featured-controls" aria-label="Product slide controls">
          <button type="button" onClick={()=>step(-1)} aria-label="Previous product"><ChevronLeft size={18}/></button>
          <span aria-live={running?'off':'polite'} aria-atomic="true">{index+1} / {count}<span className="sr-only"> {active.title}</span></span>
          <button type="button" onClick={()=>step(1)} aria-label="Next product"><ChevronRight size={18}/></button>
          {motion&&<button type="button" onClick={()=>{if(paused){setHovered(false);setFocused(false);}setPaused(!paused);}} aria-label={paused?'Play rotation':'Pause rotation'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}
        </div>}
      </div>
      <div className="ar-ring-hero-stage ar-featured-stage"
        onTouchStart={e=>{const v=e.touches[0];touch.current={x:v.clientX,y:v.clientY};}}
        onTouchCancel={()=>{touch.current=null;}}
        onTouchEnd={e=>{
          const start=touch.current;touch.current=null;
          if(!start||count<2)return;
          const end=e.changedTouches[0];const dx=end.clientX-start.x;const dy=end.clientY-start.y;
          if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)step(dx<0?1:-1);
        }}>
        <div className="ar-ring-hero-frame ar-featured-frame" key={active.image} data-enter={hasChanged}>
          <Image src={active.image} alt={active.alt} fill unoptimized loading="eager" fetchPriority={index===0?'high':'auto'} sizes="(max-width: 460px) calc(100vw - 52px), 430px" className="ar-featured-art"/>
        </div>
      </div>
    </div>
  </section>;
}
