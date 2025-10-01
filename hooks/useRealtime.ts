// hooks/useRealtime.ts
"use client";

import { useEffect, useRef } from "react";
import { sb } from "../lib/supabase";
import { DB, REALTIME } from "../lib/config";
import type { Order } from "../lib/types";

type ChangePayload<T> = {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new?: T | null;
  old?: T | null;
};

const useStableCallback = <T extends (...args: any[]) => any>(fn: T | undefined) => {
  const ref = useRef<T | undefined>(fn);
  ref.current = fn;
  return (...args: Parameters<T>) => ref.current?.(...args);
};

export function useTenantOrdersRealtime(tenantId: string | null, onChange?: (p: ChangePayload<Order>) => void) {
  const safeOnChange = useStableCallback(onChange);

  useEffect(() => {
    if (!tenantId) return;

    const channel = sb()
      .channel(REALTIME.channelForTenantOrders(tenantId))
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB.tables.orders, filter: REALTIME.filterForTenantOrders(tenantId) },
        (payload: any) => {
          const p: ChangePayload<Order> = {
            eventType: payload.eventType,
            new: payload.new ?? null,
            old: payload.old ?? null,
          };
          safeOnChange(p);
        }
      )
      .subscribe();

    return () => {
      sb().removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);
}

export function useOrderRealtime(orderId: string | null, onChange?: (order: Order | null) => void) {
  const safeOnChange = useStableCallback(onChange);

  useEffect(() => {
    if (!orderId) return;

    const channel = sb()
      .channel(`order-${orderId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB.tables.orders, filter: REALTIME.filterForOrderId(orderId) },
        (payload: any) => {
          safeOnChange((payload.new as Order) ?? null);
        }
      )
      .subscribe();

    return () => {
      sb().removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);
}
