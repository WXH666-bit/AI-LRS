"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Portrait } from "@/components/Art";
import EventEntry from "@/components/game/EventEntry";
import Header from "@/components/Header";
import Panel from "@/components/ui/Panel";
import StatusBadge from "@/components/ui/StatusBadge";
import { api } from "@/lib/api";
import { appendEvents, roleLabel } from "@/lib/formatEvent";
import RoleRoster from "@/components/game/RoleRoster";
import type { GameEvent, RoleSetupItem } from "@/lib/types";
import { useUser } from "@/lib/useUser";

interface ReplayData {
  game: {
    id: number;
    board_size: number;
    winner: string | null;
    end_reason: string | null;
    created_at: string | null;
    ended_at: string | null;
  };
  role_setup: RoleSetupItem[];
  roles: Record<number, string>;
  events: GameEvent[];
  model_stats: { model: string; turns: number; parsed: number; avg_ms: number }[];
}

export default function ReplayPage() {
  const { user, loading } = useUser();
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ReplayData | null>(null);
  const [error, setError] = useState("");
  const [shown, setShown] = useState(50);

  useEffect(() => {
    if (!user) return;
    setError("");
    setData(null);
    api<ReplayData>(`/games/${params.id}/replay`).then(setData).catch((err) => setError(err.message || "无法加载回放"));
  }, [user, params.id]);

  const lines = useMemo(() => appendEvents([], data?.events ?? []), [data]);

  const roles = useMemo(() => Object.entries(data?.roles || {}).sort((a, b) => Number(a[0]) - Number(b[0])), [data]);

  if (loading || !user) return <div className="min-h-screen" />;
  if (!data) return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-6xl p-8 text-smoke">
        {error || "正在读取回放…"}
        {error && <Link className="btn-ghost ml-4" href="/history">返回历史</Link>}
      </main>
    </div>
  );

  const winnerTone = data.game.winner === "wolf" ? "danger" : data.game.winner === "good" ? "success" : "muted";

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="eyebrow mb-3">CASE FILE #{String(data.game.id).padStart(2, "0")}</div>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-bone">{data.game.board_size} 人局回放</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge tone={winnerTone}>
                {data.game.winner === "good" ? "好人阵营获胜" : data.game.winner === "wolf" ? "狼人阵营获胜" : "对局结束"}
              </StatusBadge>
              <span className="text-sm text-smoke">{data.game.end_reason || "正常结束"}</span>
            </div>
          </div>
          <Link href="/history" className="btn-ghost w-fit">← 返回历史</Link>
        </div>

        <RoleRoster items={data.role_setup} />

        <div className="mt-4 grid grid-cols-1 gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <Panel className="h-fit p-5 sm:p-6" title={<><div className="eyebrow mb-2">IDENTITIES</div><h2 className="font-serif text-xl font-semibold text-bone">身份揭晓</h2></>}>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6 xl:grid-cols-2">
                {roles.map(([seat, role]) => (
                  <div key={seat} className="case-seat">
                    <Portrait seat={Number(seat)} />
                    <b>{seat.padStart(2, "0")}</b>
                    <span className={role === "wolf" ? "bg-red-700" : "bg-black"}>{roleLabel(role)}</span>
                  </div>
                ))}
              </div>
            </Panel>
            {data.model_stats?.length > 0 && (
              <Panel className="p-5 sm:p-6" title={<h2 className="font-serif text-xl font-semibold text-bone">模型表现</h2>}>
                <div className="mt-4 divide-y divide-white/10">
                  {data.model_stats.map((stat) => (
                    <div key={stat.model} className="py-3 text-sm first:pt-0 last:pb-0">
                      <div className="break-all font-medium text-bone">{stat.model}</div>
                      <div className="mt-2 flex justify-between gap-2 text-xs tabular-nums text-smoke">
                        <span>解析成功 {stat.parsed}/{stat.turns}</span>
                        <span>平均 {(stat.avg_ms / 1000).toFixed(2)} 秒</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            )}
          </aside>

          <Panel className="h-fit overflow-hidden">
            <div className="border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="eyebrow mb-2">EVIDENCE TIMELINE</div>
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-serif text-xl font-semibold text-bone">完整事件时间线</h2>
                <span className="text-xs text-smoke">共 {lines.length} 条记录</span>
              </div>
            </div>
            <div className="max-h-[65vh] space-y-2 overflow-y-auto p-4 sm:p-6">
              {lines.slice(0, shown).map((line) => (
                <EventEntry key={line.seq} event={line} />
              ))}
            </div>
            {lines.length > shown && (
              <div className="border-t border-white/10 p-4">
                <button className="btn-ghost w-full" onClick={() => setShown((count) => count + 200)}>
                  加载更多（剩余 {lines.length - shown} 条）
                </button>
              </div>
            )}
          </Panel>
        </div>
      </main>
    </div>
  );
}
