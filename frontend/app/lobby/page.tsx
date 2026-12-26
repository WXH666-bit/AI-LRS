"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { Icon, Portrait } from "@/components/Art";
import SeatCard from "@/components/game/SeatCard";
import { api } from "@/lib/api";
import type { GameSummary, ModelConfig, Persona } from "@/lib/types";
import { useUser } from "@/lib/useUser";

interface SeatCfg {
  modelId: number | null;
  personaId: number | null;
}

export default function LobbyPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const editor = useRef<HTMLDialogElement>(null);
  const [editing,pick] = useState<number|null>(null);
  const [seatCfg, setSeatCfg] = useState<Record<number, SeatCfg>>({});
  const [fillModelId, setFillModelId] = useState<number | null>(null);
  const [fillPersonaId, setFillPersonaId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<GameSummary>("/game/current");
      setSummary(data);
      if (!data.game || data.game.status === "ended") router.replace("/");
      else if (data.game.status !== "lobby") router.replace("/game");
    } catch {
      /* ignore */
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;
    load();
    const timer = setInterval(load, 2000);
    api<{ models: ModelConfig[] }>("/admin/model-configs").then((data) => setModels(data.models)).catch(() => {});
    api<{ personas: Persona[] }>("/admin/ai-personas").then((data) => setPersonas(data.personas)).catch(() => {});
    return () => clearInterval(timer);
  }, [user, load]);

  if (loading || !user) return <div className="min-h-screen" />;

  const game = summary?.game;
  const me = summary?.me;
  const enabledModels = models.filter((model) => model.enabled);

  async function act(path: string, body?: any) {
    setError("");
    setBusy(true);
    try {
      await api(path, { method: "POST", body: JSON.stringify(body || {}) });
      if (body?.seat_number) {
        setSeatCfg((previous) => {
          const next = { ...previous };
          delete next[body.seat_number];
          return next;
        });
      }
      editor.current?.close();
      await load();
    } catch (err: any) {
      setError(err.message || "操作失败，请稍后重试");
    } finally {
      setBusy(false);
    }
  }

  function cfgOf(seat: number): SeatCfg {
    const player = summary?.players.find((p) => p.seat === seat);
    return seatCfg[seat] ?? { modelId: player?.model_config_id ?? null, personaId: player?.persona_id ?? null };
  }

  function setCfg(seat: number, patch: Partial<SeatCfg>) {
    setSeatCfg((previous) => ({ ...previous, [seat]: { ...cfgOf(seat), ...patch } }));
  }

  const players=summary?.players || [];
  const free=players.filter(p=>p.controller_type==="empty").length;
  const ready=players.filter(p=>p.ready).length;
  const target=players.find(p=>p.seat===editing);
  function selectors(seat?:number){
    const cfg=seat?cfgOf(seat):{modelId:fillModelId,personaId:fillPersonaId};
    return <div className="grid gap-4">
      <label><span className="label">模型</span>
        <select className="input" value={cfg.modelId??""} onChange={e=>{
          const modelId=Number(e.target.value)||null;
          if(seat)setCfg(seat,{modelId});else setFillModelId(modelId);
        }}>
          <option value="">默认模型</option>
          {enabledModels.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}
        </select>
      </label>
      <label><span className="label">人格</span>
        <select className="input" value={cfg.personaId??""} onChange={e=>{
          const personaId=Number(e.target.value)||null;
          if(seat)setCfg(seat,{personaId});else setFillPersonaId(personaId);
        }}>
          <option value="">自由发挥</option>
          {personas.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
    </div>
  }
  const alert=error&&<div className="mt-4 bg-red-950 p-3 text-sm text-red-200" role="alert">{error}</div>;
  return <>
    <Header user={user}/>
    <main className="assembly">
      <header className="flex items-end justify-between mb-7 gap-4">
        <div><div className="eyebrow">ASSEMBLE &nbsp; // &nbsp; TABLE {game?.id}</div>
          <h1 className="page-title mt-2">{game?.board_size} 人局大厅</h1></div>
        <strong className="ready-count">{ready} / {players.length} <small>已准备</small></strong>
      </header>
      <div className="assembly-layout">
        <div className={"seats lobby-seats size-"+game?.board_size}>
          {players.map(p=>{
            const ai=p.controller_type==="ai", empty=p.controller_type==="empty";
            const mine=p.user_id===user.id;
            const action=game?.is_host&&(ai||empty)?
              <button disabled={busy} onClick={()=>{setError("");pick(p.seat);editor.current?.showModal()}}>{ai?"配置 AI":"＋ 添加 AI"}</button>
              : empty&&!me?<button disabled={busy} onClick={()=>act("/game/current/join",{seat_number:p.seat})}>入座</button>:null;
            return <SeatCard key={p.seat+"-"+p.controller_type} player={p} variant="lobby" isMe={mine}
              model={ai?(models.find(m=>m.id===p.model_config_id)?.display_name||"默认模型"):undefined} footer={action}/>;
          })}
        </div>
        <aside className="grid gap-5">
          <section className="panel p-5">
            <div className="eyebrow mb-3">{game?.is_host?"HOST":"PLAYER"}</div>
            <h2 className="font-serif text-xl">{me? "我的座位 · "+me.seat+" 号":game?.is_host?"房主 · 观战席":"观战席"}</h2>
            {me ? <div className="mt-4 flex gap-3">
              <button className="btn-primary flex-1" disabled={busy} onClick={()=>act("/game/current/ready",{ready:!me.ready})}>{me.ready?"取消准备":"准备"}</button>
              <button className="btn-ghost" disabled={busy} onClick={()=>act("/game/current/leave")}>离开座位</button>
            </div>: free>0&&<button className="btn-ghost mt-4 w-full" disabled={busy} onClick={()=>act("/game/current/join")}>加入游戏</button>}
          </section>
          {game?.is_host&&<>
            {free>0&&<section className="panel p-5">
              <div className="eyebrow mb-2">AI CREW</div>
              <h2 className="font-serif text-xl mb-4">补齐 {free} 个空位</h2>
              {selectors()}
              <button className="btn-ghost mt-5 w-full" disabled={busy||!enabledModels.length} onClick={()=>act("/game/current/ai-fill",{model_config_id:fillModelId,persona_id:fillPersonaId})}><Icon name="bot"/>AI 补齐所有空位</button>
              {!enabledModels.length&&<p className="mt-3 text-sm text-gold">请先由管理员添加并启用模型。</p>}
            </section>}
            <button className="btn-primary py-4 text-lg" disabled={busy||ready!==game.board_size} onClick={()=>act("/game/current/start")}><Icon name="play"/>开始游戏</button>
          </>}
          {!editing && alert}
        </aside>
      </div>
      <dialog className="tool-dialog" ref={editor} onClose={()=>pick(null)}>
        {target&&<div className="p-6">
          <div className="flex gap-4 items-center mb-5"><div className="w-16"><Portrait seat={target.seat}/></div>
            <h2 className="font-serif text-xl flex-1">{target.seat} 号 · AI 配置</h2>
            <button aria-label="关闭" onClick={()=>{setError("");editor.current?.close()}}><Icon name="cross"/></button></div>
          {selectors(target.seat)}
          <div className="flex gap-3 mt-6">
            {target.controller_type==="ai"&&<button disabled={busy} className="btn-danger" onClick={()=>act("/game/current/ai-seats",{action:"remove",seat_number:target.seat})}>移除</button>}
            <button disabled={busy||target.controller_type==="human"} className="btn-primary flex-1" onClick={()=>act("/game/current/ai-seats",{
              seat_number:target.seat,action:target.controller_type==="ai"?"update":"add",model_config_id:cfgOf(target.seat).modelId,persona_id:cfgOf(target.seat).personaId
            })}>{target.controller_type==="ai"?"保存配置":target.controller_type==="human"?"已有人入座":"添加 AI"}</button>
          </div>{alert}
        </div>}
      </dialog>
    </main>
  </>;
}
