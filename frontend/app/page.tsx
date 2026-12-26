"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {api, logout} from "@/lib/api";
import {useUser} from "@/lib/useUser";
import type {GameSummary} from "@/lib/types";
import Poster from "@/components/Poster";
import {Icon} from "@/components/Art";

export default function HomePage(){
  const {user}=useUser();
  const router=useRouter();
  const [data,setData]=useState<GameSummary|null>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if(!user)return;
    let stopped=false;
    const refresh=()=>api<GameSummary>("/game/current").then(s=>{
      if(!stopped){setData(s);setFailed(false)}
    }).catch(()=>{if(!stopped)setFailed(true)});
    refresh();
    const id=setInterval(refresh,5000);
    return ()=>{stopped=true;clearInterval(id)};
  },[user]);
  if(!user)return null;
  const game=data?.game;
  const active=game && game.status!=="ended";
  const lobby=game?.status==="lobby";
  const seats=data?.players.filter(p=>p.controller_type!=="empty");
  const menu=[
    {url:active?(lobby?"/lobby":"/game"):"/create",zh:active?(lobby?"进入房间":data?.me?"继续对局":"进入观战"):"开始游戏",en:active?(lobby?"LOBBY":"RESUME"):"START GAME",icon:"play"},
    ...(game?.status==="ended"?[{url:"/history/"+game.id,zh:"上局回放",en:"REPLAY",icon:"book"}]:[]),
    {url:"/history",zh:"历史档案",en:"ARCHIVE",icon:"files"},
    ...(user.role==="admin"?[{url:"/admin/models",zh:"模型配置",en:"MODELS",icon:"bot"},{url:"/admin/personas",zh:"AI 人格",en:"PERSONAS",icon:"user"}]:[])
  ] as const;
  return <Poster userBar={<button className="option-btn" aria-label="退出登录" title="退出登录" onClick={async()=>{await logout();router.replace("/login")}}><Icon name="exit"/><span>退出</span></button>}>
    <nav className="main-menu" aria-label="主菜单">
      {menu.map((m,i)=><Link key={m.url} href={m.url} style={{animationDelay:i*65+"ms"}} className="menu-link">
        <Icon name={m.icon as React.ComponentProps<typeof Icon>["name"]}/><strong>{m.zh}</strong><b>{m.en}</b><Icon name="arrow"/>
      </Link>)}
    </nav>
    <div className="profile-strip">
      <strong>{user.username}</strong>
      <span>{user.role==="admin"?"管理员":"玩家"} &nbsp; / &nbsp; {user.wins} 胜 · {user.games_played} 局</span>
    </div>
    {failed?<p className="table-stub">无法读取对局，正在重连…</p>:game&&
      <div className="table-stub"><b>#{String(game.id).padStart(3,"0")}</b>{game.board_size} 人局 &nbsp; / &nbsp;
        {active?lobby?seats?.length+" 人已入座":game.status==="paused"?"已暂停":seats?.filter(p=>p.alive).length+" 人存活":game.winner==="wolf"?"狼人获胜":game.winner==="good"?"好人获胜":"已结束"}</div>}
  </Poster>
}
