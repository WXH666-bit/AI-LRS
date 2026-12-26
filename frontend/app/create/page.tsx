"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import Header from "@/components/Header";
import {Icon, RoleArt, ROLES} from "@/components/Art";
import {roleLabel} from "@/lib/formatEvent";
import {api} from "@/lib/api";
import {useUser} from "@/lib/useUser";

const boards=[
  {size:6,en:"CHAOS",name:"混沌之夜",art:"wolf",roles:[2,1,1,0,0,2]},
  {size:9,en:"TRIAL",name:"假面审判",art:"hunter",roles:[3,1,1,1,0,3]},
  {size:12,en:"JUDGEMENT",name:"终局裁决",art:"guard",roles:[4,1,1,1,1,4]},
];

export default function CreatePage(){
  const {user}=useUser();
  const router=useRouter();
  const [size,choose]=useState(9);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const selected=boards.find(b=>b.size===size)!;
  async function create(){
    setBusy(true);setError("");
    try{
      await api("/game/current",{method:"POST",body:JSON.stringify({board_size:size})});
      router.push("/lobby");
    }catch(err){setBusy(false);setError(err instanceof Error?err.message:"创建失败")}
  }
  if(!user)return null;
  return <><Header user={user}/>
    <main className="choose-page">
      <div className="eyebrow">CHOOSE YOUR FATE</div><h1 className="page-title mt-2">选择对局</h1>
      <div className="decks" aria-label="对局人数">
        {boards.map(b=><button key={b.size} className="deck" aria-pressed={b.size===size} disabled={busy} onClick={()=>choose(b.size)}>
          <div className="deck-ink"><RoleArt role={b.art}/></div>
          <strong>{b.size}<small> 人局</small></strong>
          <div className="deck-info"><i>{b.en}</i><span>{b.name}</span></div>
          <span className="select-stamp">{b.size===size?"已选 ✓":"选择"}</span>
        </button>)}
      </div>
      <div className="deck-summary">
        <div className="deck-list" key={size}>{selected.roles.map((n,i)=>n>0&&<div key={i}><RoleArt role={ROLES[i]}/><span>{roleLabel(ROLES[i])} × {n}</span></div>)}
        <span>{size===6?"无警长":"有警长"}</span></div>
        <button className="btn-primary py-3 px-7" onClick={create} disabled={busy}>{busy?"创建中…":"创建并进入房间"} <Icon name="arrow"/></button>
      </div>
      {error&&<p className="mt-5 text-red-300" role="alert">{error}</p>}
    </main>
  </>;
}
