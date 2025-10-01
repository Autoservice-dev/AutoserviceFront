// app/kitchen/page.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "../../components/Header";
import KitchenOrderCard from "../../components/KitchenOrderCard";
import { useTenantOrdersRealtime } from "../../hooks/useRealtime";
import { getTenantBySlug, sb } from "../../lib/supabase";
import { DB } from "../../lib/config";
import { toDayKey, now } from "../../lib/time";
import type { Order, Tenant } from "../../lib/types";
import { kitchenUpdate } from "../../lib/api";

export default function KitchenPage() {
  const sp = useSearchParams();
  const tenantSlug = sp.get("tenant") || "";
  const key = sp.get("key") || "";

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "IN_PREP" | "READY">("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const t = await getTenantBySlug(tenantSlug);
    if (!t) {
      setTenant(null);
      setOrders([]);
      setLoading(false);
      return;
    }
    setTenant(t);
    const dayKey = toDayKey(now(), t.timezone);
    const { data } = await sb()
      .from(DB.tables.orders)
      .select("*")
      .eq(DB.fields.tenantId, t.id)
      .eq(DB.fields.dayKey, dayKey)
      .in(DB.fields.status, ["PENDING", "IN_PREP", "READY"])
      .order("created_at", { ascending: true });
    setOrders((data as Order[]) ?? []);
    setLoading(false);
  }, [tenantSlug]);

  useEffect(() => {
    if (!tenantSlug) return;
    load();
  }, [tenantSlug, load]);

  useTenantOrdersRealtime(tenant?.id ?? null, (p) => {
    setOrders((prev) => {
      if (p.eventType === "INSERT" && p.new) return [...prev, p.new as Order];
      if (p.eventType === "UPDATE" && p.new) return prev.map((o) => (o.id === (p.new as Order).id ? (p.new as Order) : o));
      if (p.eventType === "DELETE" && p.old) return prev.filter((o) => o.id !== (p.old as Order).id);
      return prev;
    });
  });

  const visible = useMemo(() => {
    if (filter === "ALL") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const setStatus = async (orderId: string, next: Order["status"]) => {
    if (!tenant || !key) return;
    await kitchenUpdate({ orderId, nextStatus: next as any }, key);
  };

  return (
    <main className="pb-12">
      <Header title={tenant ? `Cocina · ${tenant.name}` : "Cocina"} subtitle={tenantSlug || "demo"} />
      <section className="px-4 pt-4">
        <div className="mb-3 flex items-center gap-2">
          {(["ALL", "PENDING", "IN_PREP", "READY"] as const).map((f) => (
            <button
              key={f}
              className={`pressable rounded-full px-3 py-2 text-sm ${
                filter === f ? "bg-black text-white dark:bg-white dark:text-black" : "bg-black/5 dark:bg-white/10"
              }`}
              onClick={() => setFilter(f)}
            >
              {f === "ALL" ? "Todos" : f.replace("_", " ")}
            </button>
          ))}
          <div className="ml-auto">
            <button className="btn-ghost radius-md px-3 py-2 text-sm" onClick={load}>
              Recargar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="glass radius-lg p-4">
            <div className="text-sm">Cargando pedidos…</div>
          </div>
        ) : visible.length === 0 ? (
          <div className="glass radius-lg p-4">
            <div className="text-sm">Sin pedidos por ahora</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {visible.map((o) => (
              <KitchenOrderCard
                key={o.id}
                order={o}
                onTake={() => setStatus(o.id, "IN_PREP")}
                onReady={() => setStatus(o.id, "READY")}
                onServed={() => setStatus(o.id, "SERVED")}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
