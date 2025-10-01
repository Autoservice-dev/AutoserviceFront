// lib/api.ts
import { ENV } from "./config";
import type {
  CreateOrderBody,
  CreateOrderResult,
  OrderStatusResult,
  KitchenUpdateBody,
  MPPreferenceBody,
} from "./types";

type HttpMethod = "GET" | "POST";
type Json = Record<string, unknown> | undefined;

const withTimeout = async <T>(p: Promise<T>, ms = 12000): Promise<T> => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await p.then(r => r);
  } finally {
    clearTimeout(t);
  }
};

const endpoint = (path: string, params?: Record<string, string | number | boolean | undefined>) => {
  const base = ENV.edgeBaseUrl?.trim() ? ENV.edgeBaseUrl.replace(/\/+$/, "") : "";
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const q = params
    ? Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";
  return q ? `${url}?${q}` : url;
};

const request = async <T>(method: HttpMethod, path: string, body?: Json) => {
  const headers: HeadersInit = { "Content-Type": "application/json", "x-app": "autoservice-mvp" };
  const res = await withTimeout(
    fetch(endpoint(path), { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" })
  );
  if (!res.ok) {
    const msg = await safeText(res);
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return (await safeJson<T>(res)) as T;
};

const safeJson = async <T>(res: Response): Promise<T | null> => {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
};

const safeText = async (res: Response) => {
  try {
    return await res.text();
  } catch {
    return "";
  }
};

export const createOrder = (body: CreateOrderBody) =>
  request<CreateOrderResult>("POST", "/create-order", body);

export const getOrderStatus = (trackingCode: string) =>
  request<OrderStatusResult>("GET", `/order-status/${encodeURIComponent(trackingCode)}`);

export const kitchenUpdate = (payload: KitchenUpdateBody, key: string) =>
  request<{
    ok: true;
    orderId: string;
    status: string;
  }>("POST", "/kitchen-update", { ...payload, key });

export const createMPPreference = (input: MPPreferenceBody) =>
  request<{ id: string; init_point?: string; sandbox_init_point?: string }>(
    "POST",
    "/api/pay/mp/create-preference",
    input
  );

export const api = {
  createOrder,
  getOrderStatus,
  kitchenUpdate,
  createMPPreference,
};
