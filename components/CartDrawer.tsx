// components/CartDrawer.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocaleCtx } from "../providers/LocaleProvider";
import { CURRENCY } from "../lib/config";
import type { CartLineInput, CurrencyCode, Item } from "../lib/types";
import { useCart } from "../hooks/useCart";

type Props = {
  currency?: CurrencyCode;
  items?: Item[];
  onCheckout: () => void;
  disableCheckout?: boolean;
};

export default function CartDrawer({ currency = "PEN", items = [], onCheckout, disableCheckout }: Props) {
  const { t } = useLocaleCtx();
  const cart = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (items.length) {
      cart.repriceWithItems(items);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map(i => i.id + i.price_cents).join("|")]);

  const totalLabel = useMemo(
    () => CURRENCY.format(cart.state.totalCents || 0, currency),
    [cart.state.totalCents, currency]
  );
  const subtotalLabel = useMemo(
    () => CURRENCY.format(cart.state.subtotalCents || 0, currency),
    [cart.state.subtotalCents, currency]
  );

  const inc = (l: CartLineInput) => cart.setQty(l, (l.qty || 1) + 1);
  const dec = (l: CartLineInput) => cart.setQty(l, (l.qty || 1) - 1);
  const remove = (l: CartLineInput) => cart.remove(l);

  const setTipPercent = (pct: number) => {
    const tip = Math.round((cart.state.subtotalCents || 0) * (pct / 100));
    cart.setTipCents(tip);
  };

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40">
        <div className="mx-auto w-full safe-bottom-pad" style={{ maxWidth: 540, paddingInline: 16 }}>
          <div className="sheet radius-lg p-3 shadow-sheet">
            <div className="flex items-center justify-between">
              <button
                type="button"
                className="pressable btn-ghost radius-md px-3 py-2 text-sm"
                onClick={() => setOpen(true)}
              >
                {t("menu.view_cart")} · {cart.lineCount}
              </button>
              <div className="text-right">
                <div className="text-xs text-neutral-500 dark:text-neutral-400">{t("cart.total")}</div>
                <div className="text-base font-semibold">{totalLabel}</div>
              </div>
              <button
                type="button"
                className="btn-primary radius-md px-4 py-3 text-sm"
                onClick={onCheckout}
                disabled={disableCheckout || cart.lineCount === 0}
              >
                {t("cart.send_order")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div
          // Backdrop más claro en light; más fuerte en dark
          className="fixed inset-0 z-50 grid grid-rows-[1fr_auto] bg-black/20 dark:bg-black/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setOpen(false)}
        >
          <div />
          <div
            // Panel usa .sheet sin bg oscuros base
            className="sheet radius-lg mx-auto mb-2 w-full max-w-[540px] p-4 shadow-sheet animate-in slide-in-from-bottom-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold">{t("cart.title")}</div>
              <button className="btn-ghost radius-md px-3 py-2 text-sm" onClick={() => setOpen(false)}>
                ✕
              </button>
            </div>

            <div className="max-h-80 overflow-auto pr-1">
              {cart.state.lines.length === 0 ? (
                <div className="text-sm text-neutral-500 dark:text-neutral-400">{t("menu.empty")}</div>
              ) : (
                <ul className="space-y-3">
                  {cart.state.lines.map((l, idx) => {
                    const item = items.find(i => i.id === l.itemId);
                    const unit = item?.price_cents ?? 0;
                    const lineTotal = unit * (l.qty || 1);
                    return (
                      <li key={`${l.itemId}-${idx}`} className="glass radius-md p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-medium">{item?.name ?? "Item"}</div>
                            {item?.descr ? (
                              <div className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1">
                                {item.descr}
                              </div>
                            ) : null}
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold">
                              {CURRENCY.format(lineTotal, currency)}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10">
                            <button
                              type="button"
                              className="px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                              onClick={() => dec(l)}
                            >
                              −
                            </button>
                            <div className="w-8 text-center text-sm font-medium">{l.qty}</div>
                            <button
                              type="button"
                              className="px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                              onClick={() => inc(l)}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="btn-ghost radius-md px-3 py-2 text-xs"
                            onClick={() => remove(l)}
                          >
                            eliminar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">{t("cart.tip")}</div>
                <div className="flex items-center gap-2">
                  {[0, 5, 10, 15].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pressable rounded-full px-3 py-2 text-sm ${
                        (cart.state.tipCents || 0) === Math.round((cart.state.subtotalCents || 0) * (p / 100))
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "bg-black/5 dark:bg-white/10"
                      }`}
                      onClick={() => setTipPercent(p)}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-neutral-600 dark:text-neutral-300">{t("cart.subtotal")}</span>
                  <span className="font-medium">{subtotalLabel}</span>
                </div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-neutral-600 dark:text-neutral-300">{t("cart.tip")}</span>
                  <span className="font-medium">
                    {CURRENCY.format(cart.state.tipCents || 0, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base">
                  <span className="font-semibold">{t("cart.total")}</span>
                  <span className="font-semibold">{totalLabel}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  className="btn-ghost radius-md py-3"
                  onClick={() => {
                    cart.clear();
                    setOpen(false);
                  }}
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  className="btn-primary radius-md py-3"
                  onClick={() => {
                    setOpen(false);
                    onCheckout();
                  }}
                  disabled={disableCheckout || cart.lineCount === 0}
                >
                  {t("cart.send_order")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
