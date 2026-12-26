"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import ActionDock from "@/components/game/ActionDock";
import EventEntry from "@/components/game/EventEntry";
import PhaseRibbon from "@/components/game/PhaseRibbon";
import RoleRoster from "@/components/game/RoleRoster";
import SeatCard from "@/components/game/SeatCard";
import { CutScene, VoteGraph, useShow } from "@/components/game/Show";
import { Portrait, RoleArt } from "@/components/Art";
import { api } from "@/lib/api";
import { appendEvents, roleLabel, type DisplayLine } from "@/lib/formatEvent";
import type { AIStreamUpdate, GameView, LegalAction } from "@/lib/types";
import { useUser } from "@/lib/useUser";
import { GameClient } from "@/lib/ws";

export default function GamePage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const show = useShow();
  const follow = useRef(true);
  const [view, setView] = useState<GameView | null>(null);
  const [events, setEvents] = useState<DisplayLine[]>([]);
  const [streams, setStreams] = useState<Record<string, AIStreamUpdate>>({});
  const [connected, setConnected] = useState(false);
  const [toast, setToast] = useState("");
  const [speech, setSpeech] = useState("");
  const [chatText, setChatText] = useState("");
  const [tab, setTab] = useState<"public" | "wolf">("public");
  const [deadline, setDeadline] = useState(0);
  const deadlineAt = useRef<number | null>(null);
  const [busy, setBusy] = useState(false);
  const clientRef = useRef<GameClient | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user) return;
    const client = new GameClient({
      onEvents: (incoming, synced) => {
        if (!synced) incoming.forEach(show.onEvent);
        setStreams((previous) => {
          const next = { ...previous };
          const speechKinds: Record<string, string> = {
            speech: "speech",
            election_speech: "election_speak",
            election_pk_speech: "election_pk_speak",
            lynch_pk_speech: "lynch_pk_speak",
            last_words: "last_words",
            wolf_chat: "wolf_chat",
          };
          incoming.filter((event) => speechKinds[event.type]).forEach((event) => {
            Object.entries(next).forEach(([id, stream]) => {
              if (stream.actor_seat === event.actor_seat && stream.window_kind === speechKinds[event.type]) {
                delete next[id];
              }
            });
          });
          return next;
        });
        setEvents(previous => appendEvents(previous, incoming));
      },
      onStream: (update) => setStreams((previous) => {
        const current = previous[update.stream_id];
        const nextText = update.status === "retry"
          ? ""
          : update.status === "chunk"
            ? `${current?.text || ""}${update.text}`
            : update.text || current?.text || "";
        return {
          ...previous,
          [update.stream_id]: { ...update, text: nextText },
        };
      }),
      onView: (nextView) => {
        show.onView(nextView);
        const { game } = nextView;
        deadlineAt.current = game.status === "running" ? Date.now() + game.deadline * 1000 : null;
        setDeadline(Math.ceil(game.deadline));
        setStreams((previous) => Object.fromEntries(Object.entries(previous).filter(
          ([, stream]) => game.status === "running" && stream.turn_token === game.turn_token
        )));
        setView(nextView);
      },
      onError: (message) => {
        setToast(message);
        setTimeout(() => setToast(""), 3500);
        api<{ game: { status: string } | null }>("/game/current")
          .then((data) => {
            if (!data.game || data.game.status === "ended" || data.game.status === "lobby") router.replace("/");
          })
          .catch(() => {});
      },
      onStatus: setConnected,
    });
    clientRef.current = client;
    void client.connect();
    const scrollToLatest = () => {
      if (follow.current && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    };
    window.addEventListener("resize", scrollToLatest);
    const tick = setInterval(() => {
      if (deadlineAt.current !== null) setDeadline(Math.max(0, Math.ceil((deadlineAt.current - Date.now()) / 1000)));
    }, 250);
    return () => {
      window.removeEventListener("resize", scrollToLatest);
      clearInterval(tick);
      client.close();
    };
  }, [user, router]);

  useEffect(() => {
    if (follow.current && logRef.current) logRef.current.scrollTop=logRef.current.scrollHeight;
  }, [events.length, streams, tab]);

  const wolfEvents = useMemo(() => events.filter((event) => event.kind === "wolf"), [events]);
  const publicEvents = useMemo(() => events.filter((event) => event.kind !== "wolf"), [events]);

  if (loading || !user) return <div className="min-h-screen" />;

  if (!view) {
    return (
      <div className="min-h-screen">
        <Header user={user} />
        <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 sm:px-6">
          <div className="text-center"><div className="eyebrow mb-3">CONNECTING TO THE TABLE</div><h1 className="font-serif text-3xl font-semibold text-bone">{connected ? "正在加载对局…" : "正在连接对局服务…"}</h1><p className="mt-3 text-sm text-smoke">牌桌状态会在连接建立后出现。</p></div>
        </main>
      </div>
    );
  }

  const game = view.game;
  const me = view.me;
  const isEnded = game.status === "ended";
  const myTurn = me !== null && game.status === "running" && game.acting_seats.includes(me.seat);
  const canControl = game.is_host && !isEnded;

  function send(type: string, payload?: Record<string, any>) {
    clientRef.current?.sendCommand(type, payload);
  }

  function submitAction(action: LegalAction, target?: number) {
    setBusy(true);
    if (action.type === "speak") {
      send("speak", { text: speech });
      setSpeech("");
    } else if (action.type === "vote") {
      send("vote", { target: target ?? 0 });
    } else if (action.type === "use_skill") {
      send("use_skill", { skill: action.skill, target: target ?? null });
    } else if (action.type === "wolf_explode") {
      if (confirm("确定自爆吗？自爆后立即结束白天进入夜晚。")) send("wolf_explode", {});
    } else if (action.type === "wolf_chat") {
      if (chatText.trim()) {
        send("wolf_chat", { text: chatText });
        setChatText("");
      }
    } else if (action.type === "sheriff_action") {
      send("sheriff_action", action.action === "transfer" ? { action: "transfer", target } : { action: action.action });
    } else if (action.type === "pass") {
      send("pass", {});
    }
    setTimeout(() => setBusy(false), 200);
  }

  async function control(path: string, body?: Record<string, unknown>) {
    try {
      await api(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });
    } catch (err: any) {
      setToast(err.message || "操作失败");
      setTimeout(() => setToast(""), 3500);
    }
  }

  async function forceEnd() {
    if (!confirm("确定强制结束当前对局？身份将立即揭晓。")) return;
    await control("/game/current/force-end");
  }

  const currentEvents = tab === "wolf" ? wolfEvents : publicEvents;
  const currentStreams = Object.values(streams).filter((stream) => (
    game.status === "running" && stream.turn_token === game.turn_token &&
    (tab === "wolf" ? stream.window_kind === "wolf_chat" : stream.window_kind !== "wolf_chat")
  ));

  return (
    <div className={"trial "+(game.phase==="night"&&!isEnded?"night":"day")}>
      <Header user={user} />
      <CutScene cue={show.cue}/>
      {toast && <div role="alert" className="fixed left-1/2 top-24 z-50 -translate-x-1/2 rounded-xl border border-cinnabar/30 bg-ink-800 px-4 py-3 text-sm text-[#ef8f87] shadow-[0_18px_50px_rgb(0_0_0_/_30%)]">{toast}</div>}

      {!isEnded && <PhaseRibbon
        game={game}
        connected={connected}
        myTurn={myTurn}
        deadline={deadline}
        onForceEnd={user.role === "admin" && !isEnded ? forceEnd : undefined}
        onPause={canControl ? () => void control("/game/current/pause") : undefined}
        onResume={canControl ? () => void control("/game/current/resume") : undefined}
        onSpeedChange={canControl ? (speed) => void control("/game/current/speed", { speed }) : undefined}
      />}
      <main className="court">
        {isEnded && <section className={"verdict "+game.winner}>
          <RoleArt role={game.winner==="wolf"?"wolf":"seer"}/>
          <div>
            <div className="eyebrow">CASE CLOSED &nbsp; // &nbsp; #{game.game_id}</div>
            <h1 className="page-title">{game.winner==="wolf"?"狼人阵营获胜":game.winner==="good"?"好人阵营获胜":"对局结束"}</h1>
            <p>{game.end_reason}</p>
          </div>
          <div className="flex gap-4 flex-wrap">
            <button className="btn-primary" onClick={()=>router.push("/history/"+game.game_id)}>查看完整回放</button>
            <button className="btn-ghost" onClick={()=>router.push("/")}>返回首页</button>
          </div>
        </section>}
        <RoleRoster items={game.role_setup} revealed={!isEnded&&user.role==="admin"&&!me}/>
        <div className={"seats court-seats size-"+game.board_size+(isEnded?" reveal":"")}>
          {view.players.map(p=><SeatCard key={p.seat} player={p} variant="game"
            acting={game.status==="running"&&game.acting_seats.includes(p.seat)} isMe={me?.seat===p.seat}
            revealedRole={view.roles_revealed?.[p.seat]} sheriff={game.sheriff_seat===p.seat}/>)}
          <VoteGraph votes={show.votes}/>
        </div>
        <div className="court-layout">
          <section className="feed" data-channel={tab}>
            <div className="feed-tabs">
              <button aria-pressed={tab==="public"} onClick={()=>{follow.current=true;setTab("public")}}>对局记录 <i>{publicEvents.length}</i></button>
              {me?.role==="wolf"&&<button aria-pressed={tab==="wolf"} onClick={()=>{follow.current=true;setTab("wolf")}}>狼队频道 <i>{wolfEvents.length}</i></button>}
              <strong>{isEnded?"END":game.status==="paused"?"PAUSED":tab==="wolf"?"WOLF CHAT":"ON AIR"}</strong>
            </div>
            <div className="timeline" ref={logRef} onScroll={e=>{
              const list=e.currentTarget;
              follow.current=list.scrollHeight-list.scrollTop-list.clientHeight<60;
            }}>
              {currentEvents.map((event,i)=><EventEntry key={event.seq} event={event} isLatest={i===currentEvents.length-1}/>)}
              {currentStreams.map(s=><div key={s.stream_id} className={"bubble latest stream "+tab} aria-live="polite">
                <Portrait seat={s.actor_seat}/><div><strong>{s.actor_seat} 号 · {s.status==="retry"?"正在重试":"正在发言"}</strong>
                <p>{s.text}<i/></p></div>
              </div>)}
              {!currentEvents.length&&!currentStreams.length&&<div className="log-event">暂无消息</div>}
            </div>
          </section>
          {isEnded?<div className="action-dock p-5">
            <div className="eyebrow mb-3">THE CAST</div>
            {view.players.map(p=><div className="flex items-center gap-3 text-sm py-1 border-t border-white/10" key={p.seat}>
              <div className="w-8"><Portrait seat={p.seat}/></div>
              <span className="flex-1 truncate">{p.seat} 号 · {p.name}</span>
              <b>{roleLabel(view.roles_revealed?.[p.seat]||"")}</b>
            </div>)}
          </div>:<aside className={myTurn?"my-turn":""}>
            <ActionDock view={view} me={me} myTurn={myTurn} speech={speech} onSpeechChange={setSpeech} chatText={chatText} onChatTextChange={setChatText} busy={busy || !connected} submit={submitAction}/>
          </aside>}
        </div>
      </main>
    </div>
  );
}
