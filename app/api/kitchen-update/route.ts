// app/api/kitchen-update/route.ts
import { NextResponse } from "next/server";
import { sb } from "../../../lib/supabase";
import { DB, ENV, ORDER } from "../../../lib/config";
import type { Order } from "../../../lib/types";
import { now } from "../../../lib/time";

type Body = {
  orderId?: string;
  nextStatus?: Order["status"];
  key?: string;
};

const canTransition = (from: Order["status"], to: Order["status"]) => {
  const flow: Record<Order["status"], Order["status"][]> = {
    PENDING: ["IN_PREP", "READY", "CANCELED"],
    IN_PREP: ["READY", "CANCELED"],
    READY: ["SERVED", "CANCELED"],
    SERVED: [],
    CANCELED: [],
  };
  return flow[from]?.includes(to) ?? false;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const { orderId, nextStatus, key } = body;

    if (!ENV.kitchenKey || key !== ENV.kitchenKey) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    if (!orderId || !nextStatus) {
      return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
    }

    const { data: order } = await sb()
      .from(DB.tables.orders)
      .select("*")
      .eq("id", orderId)
      .maybeSingle<Order>();

    if (!order) {
      return NextResponse.json({ error: "order_not_found" }, { status: 404 });
    }
    if (!canTransition(order.status, nextStatus)) {
      return NextResponse.json({ error: "invalid_transition" }, { status: 409 });
    }

    const patch: Partial<Order> = { status: nextStatus };
    if (nextStatus === "IN_PREP" && !order.eta_minutes) {
      patch.eta_minutes = ORDER.eta.minMinutes;
      patch.eta_at = new Date(now().getTime() + (ORDER.eta.minMinutes || 8) * 60_000).toISOString();
    }
    if (nextStatus === "READY") {
      patch.eta_minutes = 0;
      patch.eta_at = now().toISOString();
    }

    const { data: updated, error } = await sb()
      .from(DB.tables.orders)
      .update(patch as any)
      .eq("id", orderId)
      .select("id, status")
      .maybeSingle<{ id: string; status: Order["status"] }>();

    if (error || !updated) {
      return NextResponse.json({ error: "update_failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, orderId: updated.id, status: updated.status });
  } catch {
    return NextResponse.json({ error: "unexpected" }, { status: 500 });
  }
}
