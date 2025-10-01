// app/track/[trackingCode]/page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../../../components/Header";
import StatusSteps from "../../../components/StatusSteps";
import EtaBadge from "../../../components/EtaBadge";
import { getOrderStatus } from "../../../lib/api";
import { ENV } from "../../../lib/config";
import type { Order, OrderStatus, OrderStatusResult } from "../../../lib/types";
import { useRouter } from "next/navigation";
import { useLocaleCtx } from "../../../providers/LocaleProvider";
import { sb } from "../../../lib/supabase";
import { useOrderRealtime } from "../../../hooks/useRealtime";

type Props = { params: { trackingCode: string } };

export default function Page({ params }: Props) {
  const { trackingCode } = params;
  const { t } = useLocaleCtx();
  const router = useRouter();

  const [data, setData] = useState<OrderStatusResult | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const fetchStatus = async () => {
    try {
      setErr(null);
      const res = await getOrderStatus(trackingCode);
      setData(res);
      setLoading(false);
      if (!orderId) {
        const { data: row } = await sb()
          .from("orders")
          .select("id, tracking_code")
          .eq("tracking_code", trackingCode)
          .maybeSingle<{ id: string; tracking_code: string }>();
        if (row?.id) setOrderId(row.id);
      }
    } catch {
      setErr(t("common.error"));
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    intervalRef.current = window.setInterval(fetchStatus, Math.max(4000, ENV.trackRefreshMs || 10000));
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackingCode]);

  useOrderRealtime(orderId, (o: Order | null) => {
    if (!o) return;
    setData((prev) => ({
      status: o.status as OrderStatus,
      etaMinutes: o.eta_minutes ?? null,
      etaAt: o.eta_at ?? null,
      number: o.number,
      tableCode: prev?.tableCode ?? undefined,
    }));
  });

  const title = useMemo(() => t("order.track_title"), [t]);
  const subtitle = useMemo(
    () =>
      data?.number
        ? `${t("order.number", { n: String(data.number) })} · ${trackingCode}`
        : `${trackingCode}`,
    [data?.number, t, trackingCode]
  );

  return (
    <main className="pb-16">
      <Header title={title} subtitle={subtitle} backHref="/" />
      <section className="px-4 pt-4">
        {loading ? (
          <div className="glass radius-lg p-4 animate-in fade-in">
            <div className="text-sm">{t("common.loading")}</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg.black/10 dark:bg-white/10">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-black/70 dark:bg-white/70" />
            </div>
          </div>
        ) : err ? (
          <div className="glass radius-lg p-4 animate-in fade-in">
            <div className="text-sm text-red-600 dark:text-red-400">{err}</div>
            <div className="mt-3">
              <button className="btn-primary radius-md px-4 py-2 text-sm" onClick={fetchStatus}>
                {t("common.retry")}
              </button>
            </div>
          </div>
        ) : data ? (
          <div className="space-y-4 animate-in fade-in">
            <StatusSteps status={data.status as any} />
            <EtaBadge etaMinutes={data.etaMinutes ?? undefined} etaAt={data.etaAt ?? undefined} />
            <div className="glass radius-lg p-4">
              <div className="text-sm text-neutral-600 dark:text-neutral-300">
                {t("order.track_subtitle")}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="glass radius-md px-3 py-2">
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {t("order.number", { n: "" }).replace("#", "").trim()}
                  </div>
                  <div className="font-semibold">#{data.number}</div>
                </div>
                {data.tableCode ? (
                  <div className="glass radius-md px-3 py-2">
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">Mesa</div>
                    <div className="font-semibold">{data.tableCode}</div>
                  </div>
                ) : null}
              </div>
              <div className="mt-4">
                <button className="btn-ghost radius-md px-4 py-2 text-sm" onClick={fetchStatus}>
                  {t("common.retry")}
                </button>
                <button className="btn-primary radius-md px-4 py-2 text-sm ml-2" onClick={() => router.back()}>
                  {t("common.back")}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
