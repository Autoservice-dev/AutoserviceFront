// lib/payments/mercadopago.ts
import { MercadoPagoConfig, Preference } from "mercadopago";

type MPBackUrls = { success?: string; failure?: string; pending?: string };
type MPPayer = { email?: string; name?: string; surname?: string; identification?: { type?: string; number?: string } };
export type MPItemInput = { id?: string; title: string; description?: string; quantity: number; unit_price: number; currency_id?: string; picture_url?: string };
export type MPPreferenceInput = {
  items: MPItemInput[];
  external_reference?: string;
  back_urls?: MPBackUrls;
  notification_url?: string;
  payer?: MPPayer;
  metadata?: Record<string, unknown>;
  auto_return?: "approved" | "all";
};

const env = {
  accessToken: process.env.MP_ACCESS_TOKEN || "",
  successUrl: process.env.MP_SUCCESS_URL || "",
  failureUrl: process.env.MP_FAILURE_URL || "",
  pendingUrl: process.env.MP_PENDING_URL || "",
  webhookSecret: process.env.MP_WEBHOOK_SECRET || "",
  edgeBaseUrl: process.env.NEXT_PUBLIC_EDGE_BASE_URL || "",
};

const client = new MercadoPagoConfig({ accessToken: env.accessToken });

const trimSlash = (s: string) => s.replace(/\/+$/, "");
const defaultBackUrls = (): MPBackUrls => ({
  success: env.successUrl || `${trimSlash(env.edgeBaseUrl)}/pay/success`,
  failure: env.failureUrl || `${trimSlash(env.edgeBaseUrl)}/pay/failure`,
  pending: env.pendingUrl || `${trimSlash(env.edgeBaseUrl)}/pay/pending`,
});
const defaultNotificationUrl = () => `${trimSlash(env.edgeBaseUrl)}/api/pay/mp/webhook`;

export async function createMPPreference(input: MPPreferenceInput) {
  const pref = new Preference(client);

  const items = input.items.map((i) => {
    const item: any = {
      title: i.title,
      description: i.description,
      quantity: Math.max(1, Math.min(999, Math.round(i.quantity))),
      unit_price: Number((i.unit_price || 0).toFixed(2)),
      currency_id: i.currency_id || "PEN",
      picture_url: i.picture_url,
    };
    if (i.id) item.id = i.id;
    return item;
  });

  const body: any = {
    items,
    back_urls: { ...defaultBackUrls(), ...input.back_urls },
    notification_url: input.notification_url || defaultNotificationUrl(),
    external_reference: input.external_reference,
    payer: input.payer,
    metadata: input.metadata,
    auto_return: input.auto_return || "approved",
  };

  const res = await pref.create({ body });
  return {
    id: res.id as string,
    init_point: (res.init_point as string) || undefined,
    sandbox_init_point: (res.sandbox_init_point as string) || undefined,
    raw: res,
  };
}

export function verifyMPWebhook(headers: Headers): boolean {
  const sig =
    headers.get("x-signature") ||
    headers.get("x-mp-signature") ||
    headers.get("x-webhook-signature");
  if (!env.webhookSecret) return true;
  return !!sig && timingSafeEqual(sig, env.webhookSecret);
}

const timingSafeEqual = (a: string, b: string) => {
  const la = a.length;
  const lb = b.length;
  let mismatch = la ^ lb;
  for (let i = 0; i < Math.max(la, lb); i++) {
    const ca = i < la ? a.charCodeAt(i) : 0;
    const cb = i < lb ? b.charCodeAt(i) : 0;
    mismatch |= ca ^ cb;
  }
  return mismatch === 0;
};

export function mpItemsFromCart(lines: { name: string; qty: number; unitPriceCents: number; currency?: string; id?: string }[]) {
  return lines.map<MPItemInput>((l) => ({
    id: l.id,
    title: l.name,
    quantity: Math.max(1, Math.round(l.qty)),
    unit_price: Number((l.unitPriceCents / 100).toFixed(2)),
    currency_id: l.currency || "PEN",
  }));
}
