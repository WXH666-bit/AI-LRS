import type { ReactNode } from "react";
import { roleLabel } from "@/lib/formatEvent";
import type { PlayerInfo } from "@/lib/types";
import { Portrait } from "@/components/Art";

interface SeatCardProps {
  player:PlayerInfo; variant:"lobby"|"game"; acting?:boolean; isMe?:boolean;
  revealedRole?:string; sheriff?:boolean; footer?:ReactNode; model?:string;
}
export default function SeatCard({player:p,variant,acting,isMe,revealedRole,sheriff,footer,model}:SeatCardProps){
  const empty=p.controller_type==="empty", lobby=variant==="lobby";
  const role=revealedRole || (!lobby && p.role);
  return <article className={"seat "+variant+(empty?" vacant":"")+(acting?" acting":"")+(!p.alive?" out":"")+(isMe?" mine":"")} data-seat={p.seat} style={{animationDelay:Math.min(p.seat*45,400)+"ms"}}>
    <div className="portrait-frame">
      {empty?<b className="unknown">?</b>:<Portrait seat={p.seat}/>}
      <strong className="seat-no">{String(p.seat).padStart(2,"0")}</strong>
      {lobby && p.ready && <b className="ready-stamp">READY!</b>}
      {!p.alive && <b className="dead-stamp">OUT</b>}
      {acting&&<span className="acting-tag">行动中<i/><i/><i/></span>}
      {sheriff && <span className="seat-crown" title="警长" aria-label="警长">♛</span>}
      {role&&<b className={"role-chip "+role}>{roleLabel(role)}</b>}
    </div>
    <div className="seat-name" title={p.name}>
      {isMe&&<b>我</b>}{lobby&&p.is_host&&<b>房主</b>}
      <span>{empty?"空位":p.name}</span>
    </div>
    {lobby && <div className="seat-model">{empty?"等待入座":model|| (p.ready?"已准备":"等待准备")}</div>}
    {footer && <div className="seat-action">{footer}</div>}
  </article>
}
