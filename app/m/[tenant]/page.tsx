// app/m/[tenant]/page.tsx
"use client";

import React, { use, useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "../../../components/Header";
import CategoryTabs from "../../../components/CategoryTabs";
import ItemCard from "../../../components/ItemCard";
import EmptyState from "../../../components/EmptyState";
import { getMenu, getTenantBySlug } from "../../../lib/supabase";
import { ROUTES } from "../../../lib/config";
import type { Category, Item, Tenant } from "../../../lib/types";
import { useLocaleCtx } from "../../../providers/LocaleProvider";

type Props = { params: Promise<{ tenant: string }> };

export default function TenantPage({ params }: Props) {
  const { tenant: tenantSlug } = use(params);
  const { t } = useLocaleCtx();
  const router = useRouter();

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const tnt = await getTenantBySlug(tenantSlug);
      const menu = await getMenu(tenantSlug);
      if (!alive) return;
      setTenant(tnt);
      setCategories(menu?.categories ?? []);
      setItems(menu?.items ?? []);
      setActiveCat(menu?.categories?.[0]?.id ?? null);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [tenantSlug]);

  const itemsByCat = useMemo(() => {
    const m = new Map<string, Item[]>();
    for (const it of items) {
      const arr = m.get(it.category_id) ?? [];
      arr.push(it);
      m.set(it.category_id, arr);
    }
    return m;
  }, [items]);

  const currentItems = useMemo(() => {
    if (!activeCat) return [];
    return (itemsByCat.get(activeCat) ?? []).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
  }, [activeCat, itemsByCat]);

  const onAdd = useCallback(() => {
    alert(t("menu.scan_qr_to_order"));
  }, [t]);

  if (loading) {
    return (
      <main className="py-6">
        <Header logoUrl="/logo.svg" title={tenantSlug} subtitle="Cargando…" />
        <div className="p-4">
          <EmptyState title="Cargando carta…" subtitle="Preparando tus opciones deliciosas." />
        </div>
      </main>
    );
  }

  if (!tenant) {
    return (
      <main className="py-6">
        <Header logoUrl="/logo.svg" title="Restaurante no encontrado" subtitle={tenantSlug} />
        <div className="p-4">
          <EmptyState
            title="No encontramos este restaurante"
            subtitle="Verifica el enlace o prueba la demo."
            ctaLabel="Probar demo"
            onCta={() => router.push(ROUTES.menu("lanonna", "T01"))}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="pb-20">
      <Header logoUrl={"/logo.svg"} title={tenant.name} subtitle={tenant.slug} />
      <section className="px-4 pt-4">
        <div className="mb-3">
          <div className="glass radius-lg p-3 text-sm">
            <div>{t("menu.scan_qr_to_order")}</div>
            <div className="mt-2 flex items-center gap-2">
              <button className="btn-primary radius-md px-4 py-2 text-sm" onClick={() => router.push(ROUTES.menu(tenantSlug, "T01"))}>
                {t("common.try_demo")}
              </button>
            </div>
          </div>
        </div>

        {categories.length ? (
          <CategoryTabs
            categories={categories.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))}
            activeId={activeCat ?? undefined}
            onChange={(id) => setActiveCat(id)}
          />
        ) : null}
      </section>

      <section className="px-4 py-4">
        {currentItems.length === 0 ? (
          <EmptyState title="Sin productos" subtitle="No hay ítems activos por ahora." />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {currentItems.map((item) => (
              <ItemCard key={item.id} item={item} currency={tenant.currency as any} onAdd={onAdd} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
