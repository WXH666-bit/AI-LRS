import type {GameInfo} from "@/lib/types";
interface Props {
  game:GameInfo;connected:boolean;myTurn:boolean;deadline:number;
  onForceEnd?:()=>void;onPause?:()=>void;onResume?:()=>void;onSpeedChange?:(speed:number)=>void;
}
export default function PhaseRibbon({game,connected,myTurn,deadline,onForceEnd,onPause,onResume,onSpeedChange}:Props){
  const night=game.phase==="night", paused=game.status==="paused";
  const counter=[Math.floor(deadline/60),deadline%60].map(n=>String(n).padStart(2,"0")).join(":");
  return <div className="ribbon"><div>
    <strong className="time-block">{night?"NIGHT":"DAY"} {String(night?game.night:Math.max(game.night,game.day)).padStart(2,"0")}</strong>
    <h1>{paused?"已暂停":game.phase_label}</h1>
    {game.window_label && game.window_label!==game.phase_label&&<span>{game.window_label}</span>}
    {myTurn&&<b className="turn">轮到你了</b>}
    {deadline>0&&<time className={deadline<=10&&myTurn?"urgent":""}>{counter}</time>}
    <div className="desk-controls">
      <span title={connected?"已连接":"正在重连"} className={connected?"linked":"offline"}>{connected?"LIVE":"重连中"}</span>
      {onPause&&<button onClick={paused?onResume:onPause}>{paused?"▶ 继续":"Ⅱ 暂停"}</button>}
      {onSpeedChange&&[1,2,3].map(s=><button key={s} aria-pressed={game.speed===s} onClick={()=>onSpeedChange(s)}>{s===3?"快进":s+"×"}</button>)}
      {onForceEnd&&<button className="stop-game" onClick={onForceEnd}>强制结束</button>}
    </div>
  </div></div>
}
