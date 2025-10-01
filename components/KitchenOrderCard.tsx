// components/KitchenOrderCard.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { sb } from "../lib/supabase";
import { DB } from "../lib/config";
import type { Order } from "../lib/types";
import EtaBadge from "./EtaBadge";
import { useLocaleCtx } from "../providers/LocaleProvider";

type Line = {
  id: string;
  qty: number;
  name_snapshot: string;
  total_line_cents: number;
};

type Props = {
  order: Order;
  onTake?: () => void;
  onReady?: () => void;
  onServed?: () => void;
};

export default function KitchenOrderCard({ order, onTake, onReady, onServed }: Props) {
  const { t } = useLocaleCtx();
  const [lines, setLines] = useState<Line[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const { data } = await sb()
        .from(DB.tables.orderItems)
        .select("id, qty, name_snapshot, total_line_cents")
        .eq("order_id", order.id)
        .order("id", { ascending: true });
      if (!alive) return;
      setLines((data as Line[]) ?? []);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [order.id]);

  const statusColor = useMemo(() => {
    switch (order.status) {
      case "PENDING":
        return "bg-amber-500/15 text-amber-600 dark:text-amber-300";
      case "IN_PREP":
        return "bg-blue-500/15 text-blue-600 dark:text-blue-300";
      case "READY":
        return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300";
      case "SERVED":
        return "bg-neutral-500/15 text-neutral-600 dark:text-neutral-300";
      default:
        return "bg-neutral-500/10 text-neutral-600 dark:text-neutral-300";
    }
  }, [order.status]);

  return (
    <div className="card radius-lg p-4 animate-in fade-in">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="badge text-xs font-semibold">#{order.number}</div>
          <div className={`badge ${statusColor}`}>{order.status}</div>
        </div>
        <EtaBadge etaMinutes={order.eta_minutes ?? undefined} etaAt={order.eta_at ?? undefined} compact />
      </div>

      <div className="glass radius-md p-3">
        {loading ? (
          <div className="space-y-2">
            <div className="h-3 w-2/3 rounded bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-1/2 rounded bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-3/4 rounded bg-black/10 dark:bg-white/10" />
          </div>
        ) : lines.length === 0 ? (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">Sin líneas</div>
        ) : (
          <ul className="space-y-2">
            {lines.map((l) => (
              <li key={l.id} className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/5 text-xs font-semibold dark:bg-white/10">
                    {l.qty}
                  </span>
                  <span className="text-sm font-medium leading-tight">{l.name_snapshot}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          className={`radius-md px-3 py-2 text-sm ${order.status !== "PENDING" ? "opacity-50 pointer-events-none btn-ghost" : "btn-ghost"}`}
          onClick={onTake}
        >
          Tomar
        </button>
        <button
          type="button"
          className={`radius-md px-3 py-2 text-sm ${order.status !== "IN_PREP" ? "opacity-50 pointer-events-none btn-ghost" : "btn-ghost"}`}
          onClick={onReady}
        >
          Listo
        </button>
        <button
          type="button"
          className={`radius-md px-3 py-2 text-sm ${order.status !== "READY" ? "opacity-50 pointer-events-none btn-primary" : "btn-primary"}`}
          onClick={onServed}
        >
          Servido
        </button>
      </div>
    </div>
  );
}
