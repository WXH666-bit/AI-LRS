"use client";

import { useRef, type ReactNode } from "react";
import { WolfMark, Wordmark } from "./Art";
import { Options, useEffects } from "./Effects";

export default function Poster({children,userBar}:{children:ReactNode; userBar?:ReactNode}) {
  const frame=useRef<HTMLElement>(null);
  const {mode}=useEffects();
  function drift(x:number,y:number){
    if(mode!=="full")return;
    frame.current?.style.setProperty("--x",x+"px");
    frame.current?.style.setProperty("--y",y+"px");
  }
  return <main ref={frame} className="poster" onPointerMove={e=>{
    if(e.pointerType==="mouse")drift((.5-e.clientX/innerWidth)*22,(.5-e.clientY/innerHeight)*16)
  }} onPointerLeave={()=>drift(0,0)}>
    <div className="poster-print" aria-hidden/>
    <div className="poster-splinters" aria-hidden>{Array.from({length:10},(_,i)=><i key={i} style={{left:(40+i*6)+"%",animationDelay:(-i*1.39)+"s",animationDuration:(6+i%4)+"s"}}/>)}</div>
    <header className="poster-tools">
      <div className="brand"><WolfMark/><strong>AI 狼人杀</strong></div>
      <div className="flex items-center gap-2">{userBar}<Options guide/><Options/></div>
    </header>
    <section className="poster-body">
      <div className="title-block">
        <h1><Wordmark/></h1>
        <div className="catchline"><span>假面之下，谁在说谎？</span><b aria-hidden>★</b></div>
      </div>
      {children}
    </section>
    <footer className="imprint" aria-hidden><span>◆ &nbsp; NIGHT TRIAL &nbsp; // &nbsp; AI WEREWOLF</span><i/> MASK / LIE</footer>
  </main>
}
