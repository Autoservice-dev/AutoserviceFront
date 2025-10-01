// app/api/pay/mp/webhook/route.ts
import { NextResponse } from "next/server";
import { verifyMPWebhook } from "../../../../../lib/payments/mercadopago";

export async function GET() {
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  try {
    if (!verifyMPWebhook(req.headers)) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    let payload: any = null;
    try {
      payload = await req.json();
    } catch {
      payload = null;
    }

    const url = new URL(req.url);
    const qp = Object.fromEntries(url.searchParams.entries());
    const topic = qp.topic || payload?.topic || payload?.type || "";
    const id = qp.id || payload?.data?.id || payload?.id || "";

    return NextResponse.json({ ok: true, topic, id });
  } catch {
    return NextResponse.json({ error: "webhook_error" }, { status: 500 });
  }
}
