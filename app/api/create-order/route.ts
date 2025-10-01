// app/api/create-order/route.ts
import { NextResponse } from "next/server";
import { sb, getTenantBySlug } from "../../../lib/supabase";
import { DB, ORDER } from "../../../lib/config";
import { now, toDayKey, etaMinutesFromQueue, etaAt } from "../../../lib/time";
import type { CreateOrderBody, Item, Order } from "../../../lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateOrderBody;
    const { tenantSlug, tableCode, lines, tipCents = 0, note = "" } = body;

    if (!tenantSlug || !tableCode || !lines?.length) {
      return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
    }

    const tenant = await getTenantBySlug(tenantSlug);
    if (!tenant) return NextResponse.json({ error: "tenant_not_found" }, { status: 404 });

    const { data: tableRow } = await sb()
      .from(DB.tables.tables)
      .select("id, code, is_active")
      .eq(DB.fields.tenantId, tenant.id)
      .eq("code", tableCode)
      .maybeSingle<{ id: string; code: string; is_active: boolean }>();
    if (!tableRow || tableRow.is_active === false) {
      return NextResponse.json({ error: "table_not_found" }, { status: 404 });
    }

    const itemIds = Array.from(new Set(lines.map((l) => l.itemId)));
    const { data: items } = await sb()
      .from(DB.tables.items)
      .select("*")
      .eq(DB.fields.tenantId, tenant.id)
      .in("id", itemIds)
      .eq(DB.fields.isAvailable, true);
    const castItems = (items ?? []) as Item[];

    const byId = new Map(castItems.map((i) => [i.id, i]));
    if (itemIds.some((id) => !byId.get(id))) {
      return NextResponse.json({ error: "unavailable_items" }, { status: 409 });
    }

    let subtotal = 0;
    let basePrep: number = ORDER.eta.minMinutes;
    for (const l of lines) {
      const it = byId.get(l.itemId)!;
      const qty = Math.max(1, Math.min(99, l.qty || 1));
      subtotal += (it.price_cents || 0) * qty;
      basePrep = Math.max(basePrep, it.prep_minutes ?? ORDER.eta.minMinutes);
    }
    const tip = Math.max(0, Math.round(tipCents || 0));
    const total = subtotal + tip;

    const nowDate = now();
    const dayKey = toDayKey(nowDate, tenant.timezone);

    const { data: queue } = await sb()
      .from(DB.tables.orders)
      .select("id, status")
      .eq(DB.fields.tenantId, tenant.id)
      .eq(DB.fields.dayKey, dayKey)
      .in(DB.fields.status, ["PENDING", "IN_PREP"]);
    const queuedOrders = (queue ?? []).length;

    const etaMinutes = etaMinutesFromQueue(basePrep, queuedOrders);
    const etaAtDate = etaAt(nowDate, etaMinutes);

    const { data: numRow } = await sb()
      .from(DB.tables.orders)
      .select("number")
      .eq(DB.fields.tenantId, tenant.id)
      .eq(DB.fields.dayKey, dayKey)
      .order("number", { ascending: false })
      .limit(1)
      .maybeSingle<{ number: number }>();
    const nextNumber = (numRow?.number ?? 0) + 1;

    const trackingCode = Math.random().toString(36).slice(2, 10).toUpperCase();

    const { data: order, error: orderErr } = await sb()
      .from(DB.tables.orders)
      .insert({
        tenant_id: tenant.id,
        table_id: tableRow.id,
        number: nextNumber,
        status: "PENDING",
        subtotal_cents: subtotal,
        tip_cents: tip,
        tax_cents: 0,
        total_cents: total,
        customer_note: note.slice(0, 240),
        eta_minutes: etaMinutes,
        eta_at: etaAtDate.toISOString(),
        tracking_code: trackingCode,
        day_key: dayKey,
      } satisfies Partial<Order>)
      .select("*")
      .maybeSingle<Order>();

    if (orderErr || !order) {
      return NextResponse.json({ error: "order_insert_failed" }, { status: 500 });
    }

    const orderItemsPayload = lines.map((l) => {
      const it = byId.get(l.itemId)!;
      const qty = Math.max(1, Math.min(99, l.qty || 1));
      return {
        order_id: order.id,
        item_id: it.id,
        name_snapshot: it.name,
        price_cents_snapshot: it.price_cents,
        qty,
        options_json:
          l.variantId || (l.addons && l.addons.length)
            ? { variantId: l.variantId ?? null, addons: l.addons ?? [] }
            : null,
        total_line_cents: it.price_cents * qty,
      };
    });

    const { error: linesErr } = await sb().from(DB.tables.orderItems).insert(orderItemsPayload as any);
    if (linesErr) {
      return NextResponse.json({ error: "order_items_failed" }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      trackingCode,
      number: nextNumber,
      etaMinutes,
      etaAt: etaAtDate.toISOString(),
      totalCents: total,
    });
  } catch {
    return NextResponse.json({ error: "unexpected" }, { status: 500 });
  }
}
