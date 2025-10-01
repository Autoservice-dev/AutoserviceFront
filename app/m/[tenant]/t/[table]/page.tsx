// app/m/[tenant]/t/[table]/page.tsx
"use client";

import React, { use, useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "../../../../../components/Header";
import CategoryTabs from "../../../../../components/CategoryTabs";
import ItemCard from "../../../../../components/ItemCard";
import CartDrawer from "../../../../../components/CartDrawer";
import EmptyState from "../../../../../components/EmptyState";
import { getMenu, getTenantBySlug } from "../../../../../lib/supabase";
import { ROUTES } from "../../../../../lib/config";
import { useCart } from "../../../../../hooks/useCart";
import { createOrder } from "../../../../../lib/api";
import type { Category, Item, Tenant } from "../../../../../lib/types";

type Props = {
  params: Promise<{ tenant: string; table: string }>;
};

export default function Page({ params }: Props) {
  const { tenant: tenantSlug, table: tableCode } = use(params);
  const router = useRouter();

  const cart = useCart({ tenantSlug, tableCode });

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const t = await getTenantBySlug(tenantSlug);
      const menu = await getMenu(tenantSlug);
      if (!mounted) return;
      setTenant(t);
      setCategories(menu?.categories ?? []);
      setItems(menu?.items ?? []);
      setActiveCat(menu?.categories?.[0]?.id ?? null);
      cart.hydrate(tenantSlug as any, tableCode as any);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [tenantSlug, tableCode, cart]);

  const itemsByCat = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const it of items) {
      const arr = map.get(it.category_id) ?? [];
      arr.push(it);
      map.set(it.category_id, arr);
    }
    return map;
  }, [items]);

  const currentItems = useMemo(() => {
    if (!activeCat) return [];
    return (itemsByCat.get(activeCat) ?? []).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
  }, [activeCat, itemsByCat]);

  const onAdd = useCallback(
    (line: { itemId: string; qty: number; variantId?: string | null; addons?: { id: string; qty: number }[] }) => {
      cart.add(line);
    },
    [cart]
  );

  const onCheckout = useCallback(async () => {
    if (cart.state.lines.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await createOrder({
        tenantSlug,
        tableCode,
        lines: cart.state.lines,
        tipCents: cart.state.tipCents || 0,
        note: cart.state.note || "",
      });
      cart.clear();
      router.push(ROUTES.track(res.trackingCode));
    } catch {
      setSubmitting(false);
      alert("No pudimos crear tu pedido. Intenta de nuevo.");
    }
  }, [cart, router, tableCode, tenantSlug, submitting]);

  if (loading) {
    return (
      <main className="py-6">
        <Header logoUrl={tenant?.id ? (tenant as any)?.logo_url : "/logo.svg"} title={tenant?.name} subtitle={tenant?.slug} />
        <div className="p-4">
          <EmptyState title="Cargando carta…" subtitle="Preparando tus opciones deliciosas." />
        </div>
      </main>
    );
  }

  if (!tenant || categories.length === 0 || items.length === 0) {
    return (
      <main className="py-6">
        <Header logoUrl="/logo.svg" title="Sin datos" subtitle={tenantSlug} backHref={ROUTES.menu(tenantSlug)} />
        <div className="p-4">
          <EmptyState
            title="Carta no disponible"
            subtitle="Este restaurante aún no tiene productos activos."
            ctaLabel="Volver"
            onCta={() => router.push(ROUTES.menu(tenantSlug))}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="pb-28">
      <Header logoUrl={"/logo.svg"} title={tenant.name} subtitle={`Mesa ${tableCode}`} backHref={ROUTES.menu(tenantSlug)} />
      <section className="px-4 pt-4">
        <CategoryTabs
          categories={categories.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))}
          activeId={activeCat ?? undefined}
          onChange={(id: string) => setActiveCat(id)}
        />
      </section>
      <section className="px-4 py-4">
        {currentItems.length === 0 ? (
          <EmptyState title="Sin productos" subtitle="No hay ítems en esta categoría." />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {currentItems.map((item) => (
              <ItemCard key={item.id} item={item} currency={tenant.currency as any} onAdd={onAdd} />
            ))}
          </div>
        )}
      </section>
      <CartDrawer currency={tenant.currency as any} items={items} onCheckout={onCheckout} disableCheckout={submitting} />
    </main>
  );
}
