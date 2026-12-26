import {Portrait} from "@/components/Art";
import type {DisplayLine} from "@/lib/formatEvent";

export default function EventEntry({event,isLatest=false}:{event:DisplayLine;isLatest?:boolean}){
  if(event.seat && event.speech)return <div className={"bubble "+event.kind+(isLatest?" latest":"")}>
    <Portrait seat={event.seat}/>
    <div><strong>{event.seat} 号{event.kind==="wolf"?" · 狼队":""}</strong><p>{event.speech}</p></div>
  </div>;
  return <div className={"log-event "+event.kind}>{event.kind==="private"&&<strong>私密 · </strong>}{event.text}</div>;
}
