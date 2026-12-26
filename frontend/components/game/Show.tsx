"use client";

import {useEffect,useRef,useState} from "react";
import {Portrait, RoleArt, ROLE_NAMES, ROLES} from "@/components/Art";
import {useEffects} from "@/components/Effects";
import type {GameEvent,GameView} from "@/lib/types";
import {roleLabel} from "@/lib/formatEvent";

type Moment = {
  type: "identity"|"night"|"day"|"speech"|"death"|"explode"|"pk"|"check";
  title:string; caption:string; role?:string; seat?:number; seats?:number[];
};
type Vote = {from:number;to:number;weight:number};
const voteTypes=["vote","pk_vote","election_vote","election_pk_vote"];
export function useShow(){
  const {mode}=useEffects();
  const preference=useRef(mode);
  preference.current=mode;
  const [cue,setCue]=useState<Moment|null>(null);
  const [votes,setVotes]=useState<Vote[]>([]);
  const previous=useRef<GameView|null>(null);
  const cueUntil=useRef(0);
  const ballot=useRef("");
  const accumulated=useRef<Vote[]>([]);
  const timeout=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const hideVotes=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>{clearTimeout(timeout.current);clearTimeout(hideVotes.current)},[]);
  function show(moment:Moment){
    const brief=preference.current==="brief";
    const small=moment.type==="speech";
    if(preference.current==="fast"||document.hidden||small&&brief)return;
    if((small||moment.type==="day"||moment.type==="night")&&Date.now()<cueUntil.current)return;
    clearTimeout(timeout.current);
    const ms=small?620:brief?750:moment.type==="identity"?1950:1200;
    cueUntil.current=small?0:Date.now()+ms;
    setCue(moment);
    timeout.current=setTimeout(()=>setCue(null),ms);
  }
  function onView(next:GameView){
    const old=previous.current;
    previous.current=next;
    const {game,me}=next;
    if(game.status!=="running"){
      setCue(null);setVotes([]);cueUntil.current=0;
      return;
    }
    if(!old && me?.role){
      show({type:"identity",role:me.role,title:roleLabel(me.role),caption:ROLE_NAMES[ROLES.indexOf(me.role)]});
    }else if(game.phase==="night" && game.night!==old?.game.night){
      show({type:"night",title:"夜幕降临",caption:"NIGHT "+String(game.night).padStart(2,"0")});
    }else if(game.phase==="day_speech" && game.day!==old?.game.day){
      show({type:"day",title:"天亮了",caption:"DAY "+String(game.day).padStart(2,"0")});
    }
    if(game.turn_token!==old?.game.turn_token && game.acting_seats.length===1 &&
      ["speech","election_speak","election_pk_speak","lynch_pk_speak","last_words"].includes(game.window_kind||"")){
      const seat=game.acting_seats[0];
      if(game.window_kind?.includes("pk")&&old?.game.window_kind!==game.window_kind){
        const results=accumulated.current;
        const totals=new Map<number,number>();
        for(const v of results)totals.set(v.to,(totals.get(v.to)||0)+v.weight);
        const max=Math.max(...totals.values());
        const seats=Array.from(totals.keys()).filter(n=>totals.get(n)===max);
        show({type:"pk",caption:"FACE OFF",title:"平票对决",seats});
      }else show({type:"speech",title:seat+" 号",caption:game.window_label,seat});
    }
  }
  function onEvent(e:GameEvent){
    const actor=e.actor_seat;
    if(voteTypes.includes(e.type)&&actor){
      const group=[e.day,e.night,e.type].join("/");
      if(group!==ballot.current){ballot.current=group;accumulated.current=[]}
      const weight=e.type==="vote"&&previous.current?.game.sheriff_seat===actor?1.5:1;
      if(e.payload.target)accumulated.current=[...accumulated.current,{from:actor,to:e.payload.target,weight}];
      if(preference.current==="full"){
        setVotes(accumulated.current);
        clearTimeout(hideVotes.current);
        hideVotes.current=setTimeout(()=>setVotes([]),1350);
      }
    }
    if(e.type==="wolf_explode" && actor)show({type:"explode",seat:actor,title:actor+" 号自爆",caption:"EXPOSED!"});
    if(e.type==="lynch_result" && e.payload.seat)show({type:"death",seat:e.payload.seat,title:e.payload.seat+" 号出局",caption:"ELIMINATED"});
    if(e.type==="seer_result" && e.payload.target)show({type:"check",seat:e.payload.target,title:e.payload.target+" 号 · "+(e.payload.result==="wolf"?"狼人":"好人"),caption:"查验结果"});
  }
  return {cue:mode==="fast"?null:cue,votes:mode==="full"?votes:[],onView,onEvent};
}

export function CutScene({cue}:{cue:Moment|null}){
  if(!cue)return null;
  return <div key={cue.type+cue.title+cue.caption} aria-hidden className={"cut-scene "+cue.type}>
    <div className="cut-bar">
      {cue.role&&<div className="flip-role"><RoleArt role={cue.role}/></div>}
      {cue.seat&&<div className="eye-slice"><Portrait seat={cue.seat}/></div>}
      {cue.type==="pk"&&<div className="duel">{cue.seats?.map(n=><Portrait key={n} seat={n}/>)}</div>}
      <div className="cut-caption"><i>{cue.caption}</i><strong>{cue.title}</strong></div>
    </div>
  </div>
}

export function VoteGraph({votes}:{votes:Vote[]}){
  const svg=useRef<SVGSVGElement>(null);
  const [points,setPoints]=useState<Record<number,number[]>>({});
  useEffect(()=>{
    const container=svg.current?.parentElement;
    if(!container||!votes.length)return;
    function measure(){
      if(!container)return;
      const positions:Record<number,number[]>={};
      const bounds=container.getBoundingClientRect();
      container.querySelectorAll<HTMLElement>("[data-seat]").forEach(el=>{
        const box=el.getBoundingClientRect();
        positions[Number(el.dataset.seat)]=[box.left-bounds.left+box.width/2,box.top-bounds.top+box.height/2];
      });
      setPoints(positions);
    }
    const observer=new ResizeObserver(measure);
    observer.observe(container);measure();
    return ()=>observer.disconnect();
  },[votes]);
  if(!votes.length)return null;
  return <svg className="vote-lines" ref={svg} aria-hidden>
    <defs><marker id="vote-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#ffd52f"/></marker></defs>
    {votes.map(({from,to})=>{
      if(!points[from]||!points[to])return null;
      const [x,y]=points[from],[u,v]=points[to];
      const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1;
      return <path key={from} d={`M${x} ${y} Q${(x+u)/2-dy*.15} ${(y+v)/2+dx*.15} ${u-dx*24/len} ${v-dy*24/len}`} fill="none" stroke="#ffd52f" strokeWidth="4" markerEnd="url(#vote-tip)" pathLength="1"/>;
    })}
    {[...new Set(votes.map(v=>v.to))].map(seat=>points[seat]&&<g key={seat} transform={"translate("+points[seat].join(",")+")"}>
      <circle r="19" fill="#db0023" stroke="white" strokeWidth="2"/><text y="6" textAnchor="middle" fill="white" fontSize="18" fontWeight="900">{votes.reduce((n,v)=>v.to===seat?n+v.weight:n,0)}</text>
    </g>)}
  </svg>
}
