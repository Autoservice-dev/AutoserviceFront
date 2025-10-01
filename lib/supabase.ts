// lib/supabase.ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ENV, DB, REALTIME } from "./config";
import type { Tenant, MenuData, Category, Item } from "./types";

let client: SupabaseClient | null = null;

export const sb = (): SupabaseClient => {
  if (!client) {
    client = createClient(ENV.supabaseUrl, ENV.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { "x-app": "autoservice-mvp" } },
    });
  }
  return client;
};

export const getTenantBySlug = async (slug: string): Promise<Tenant | null> => {
  const { data, error } = await sb()
    .from(DB.tables.tenants)
    .select("*")
    .eq("slug", slug)
    .maybeSingle<Tenant>();
  if (error) return null;
  return data ?? null;
};

export const getActiveCategories = async (tenantId: string): Promise<Category[]> => {
  const { data } = await sb()
    .from(DB.tables.categories)
    .select("*")
    .eq(DB.fields.tenantId, tenantId)
    .eq(DB.fields.isActive, true)
    .order("sort", { ascending: true });
  return (data ?? []) as Category[];
};

export const getAvailableItems = async (tenantId: string): Promise<Item[]> => {
  const { data } = await sb()
    .from(DB.tables.items)
    .select("*")
    .eq(DB.fields.tenantId, tenantId)
    .eq(DB.fields.isAvailable, true)
    .order("sort", { ascending: true });
  return (data ?? []) as Item[];
};

export const getMenu = async (tenantSlug: string): Promise<MenuData | null> => {
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) return null;
  const [categories, items] = await Promise.all([
    getActiveCategories(tenant.id),
    getAvailableItems(tenant.id),
  ]);
  return { categories, items };
};

export const subscribeTenantOrders = (
  tenantId: string,
  onChange: (payload: unknown) => void
) => {
  const channel = sb()
    .channel(REALTIME.channelForTenantOrders(tenantId))
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: DB.tables.orders, filter: REALTIME.filterForTenantOrders(tenantId) },
      onChange
    )
    .subscribe();
  return () => {
    sb().removeChannel(channel);
  };
};
