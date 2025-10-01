// app/api/pay/mp/create-preference/route.ts
import { NextResponse } from "next/server";
import { createMPPreference } from "../../../../../lib/payments/mercadopago";

type Body = {
  items?: { id?: string; title: string; description?: string; quantity: number; unit_price: number; currency_id?: string; picture_url?: string }[];
  external_reference?: string;
  back_urls?: { success?: string; failure?: string; pending?: string };
  notification_url?: string;
  payer?: { email?: string; name?: string; surname?: string; identification?: { type?: string; number?: string } };
  metadata?: Record<string, unknown>;
  auto_return?: "approved" | "all";
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    if (!body?.items?.length) {
      return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
    }
    const pref = await createMPPreference({
      items: body.items,
      external_reference: body.external_reference,
      back_urls: body.back_urls,
      notification_url: body.notification_url,
      payer: body.payer,
      metadata: body.metadata,
      auto_return: body.auto_return,
    });
    return NextResponse.json({ id: pref.id, init_point: pref.init_point, sandbox_init_point: pref.sandbox_init_point });
  } catch {
    return NextResponse.json({ error: "mp_preference_failed" }, { status: 500 });
  }
}
