"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Icon, RoleArt, ROLES, ROLE_GUIDE } from "./Art";
import { roleLabel } from "@/lib/formatEvent";

const modes = ["full", "brief", "fast"] as const;
type Mode = typeof modes[number];
const Effects = createContext<{mode: Mode; select: (m:Mode)=>void}>({mode:"full",select:()=>{}});
export const useEffects = () => useContext(Effects);

export function EffectsProvider({children}:{children: ReactNode}) {
  const [mode,setMode] = useState<Mode>("full");
  const path = usePathname();
  useEffect(()=>{
    const saved = localStorage.getItem("trial-motion") as Mode;
    if (modes.includes(saved)) setMode(saved);
  },[]);
  function select(next:Mode) {
    setMode(next);
    localStorage.setItem("trial-motion",next);
  }
  return <Effects.Provider value={{mode,select}}>
    <div data-motion={mode}>
      {children}
      {mode==="full" && <div key={path} className="scene-wipe" aria-hidden/>}
    </div>
  </Effects.Provider>;
}

export function Options({guide=false}:{guide?:boolean}) {
  const ref = useRef<HTMLDialogElement>(null);
  const {mode,select} = useEffects();
  return <>
    <button type="button" className="option-btn" aria-label={guide?"游戏规则":"演出设置"} onClick={()=>ref.current?.showModal()}>
      <Icon name={guide?"book":"cog"}/><span>{guide?"游戏规则":"演出设置"}</span>
    </button>
    <dialog ref={ref} className="tool-dialog" onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
      <div className="p-6">
        <button className="absolute right-4 top-4 p-2" aria-label="关闭" onClick={()=>ref.current?.close()}><Icon name="cross"/></button>
        <div className="eyebrow">{guide?"RULE BOOK":"MOTION"}</div>
        <h2 className="mt-2 mb-5 text-2xl font-black">{guide?"游戏规则":"演出设置"}</h2>
        {guide ? <>
          <p className="mb-4 text-sm leading-6 text-smoke">夜晚使用技能，白天发言并投票放逐。9 人和 12 人局首夜后竞选警长，警长有 1.5 票。平票时进行 PK 发言和重投。</p>
          {ROLES.map((role,i)=><div className="flex items-center gap-4 py-2 border-t border-white/15" key={role}>
            <div className="w-14 shrink-0"><RoleArt role={role}/></div><div><b>{roleLabel(role)}</b><p className="mt-1 text-sm text-smoke">{ROLE_GUIDE[i]}</p></div>
          </div>)}
        </> : <div className="grid gap-3">{modes.map((m,i)=><button type="button" className={m===mode?"btn-primary":"btn-ghost"} aria-pressed={mode===m} key={m} onClick={()=>select(m)}>
          {["完整演出","精简演出","极速模式"][i]}
        </button>)}<p className="text-xs text-smoke">只影响本机的画面动效。对局速度由房主控制。</p></div>}
      </div>
    </dialog>
  </>;
}
