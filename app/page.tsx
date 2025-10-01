// app/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import { ROUTES } from "../lib/config";
import { useLocaleCtx } from "../providers/LocaleProvider";

export default function HomePage() {
  const { t } = useLocaleCtx();
  const router = useRouter();
  const [tenant, setTenant] = useState("lanonna");
  const [table, setTable] = useState("T01");

  const goMenu = () => {
    if (!tenant.trim()) return;
    router.push(ROUTES.menu(tenant.trim()));
  };

  const goTable = () => {
    if (!tenant.trim() || !table.trim()) return;
    router.push(ROUTES.menu(tenant.trim(), table.trim()));
  };

  return (
    <main className="pb-16">
      <Header title="Autoservice" subtitle="MVP • Self-ordering" />
      <section className="px-4 pt-6 space-y-6">
        <div className="glass radius-lg p-5 text-center">
          <h1 className="text-xl font-semibold tracking-tight">Order & Pay at the Table</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
            {t("menu.scan_qr_to_order")}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              className="btn-primary radius-md px-4 py-2 text-sm"
              onClick={() => router.push(ROUTES.menu("lanonna", "T01"))}
            >
              {t("common.try_demo")}
            </button>
            <button
              className="btn-ghost radius-md px-4 py-2 text-sm"
              onClick={() => router.push(ROUTES.menu("lanonna"))}
            >
              Preview
            </button>
          </div>
        </div>

        <div className="glass radius-lg p-5">
          <div className="text-sm font-semibold mb-3">Probar con tu slug/mesa</div>
          <div className="grid grid-cols-1 gap-3">
            <label className="flex items-center gap-2">
              <span className="w-24 text-xs text-neutral-500 dark:text-neutral-400">Tenant</span>
              <input
                value={tenant}
                onChange={(e) => setTenant(e.target.value.toLowerCase())}
                className="flex-1 radius-md border border-black/10 bg-black/5 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/10"
                placeholder="tu-restaurante"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="w-24 text-xs text-neutral-500 dark:text-neutral-400">Mesa</span>
              <input
                value={table}
                onChange={(e) => setTable(e.target.value.toUpperCase())}
                className="flex-1 radius-md border border-black/10 bg-black/5 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/10"
                placeholder="T01"
              />
            </label>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button className="btn-ghost radius-md py-3" onClick={goMenu}>
                Ver Carta
              </button>
              <button className="btn-primary radius-md py-3" onClick={goTable}>
                Ir a Mesa
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-black/10 p-5 text-xs text-neutral-600 dark:border-white/10 dark:text-neutral-300">
          <div>QR esperado: <code className="rounded bg-black/5 px-2 py-1 dark:bg-white/10">/m/&lt;tenant&gt;/t/&lt;table&gt;</code></div>
          <div className="mt-1">Ejemplo: <code className="rounded bg-black/5 px-2 py-1 dark:bg-white/10">/m/lanonna/t/T01</code></div>
        </div>
      </section>
    </main>
  );
}
