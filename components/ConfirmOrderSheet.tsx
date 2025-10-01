// components/ConfirmOrderSheet.tsx
"use client";

import { useMemo } from "react";
import { useLocaleCtx } from "../providers/LocaleProvider";
import NoteAndTip from "./NoteAndTip";
import { CURRENCY } from "../lib/config";
import type { CartLineInput, CurrencyCode, Item } from "../lib/types";

type Props = {
  open: boolean;
  items: Item[];
  lines: CartLineInput[];
  currency?: CurrencyCode;
  note: string;
  tipCents: number;
  loading?: boolean;
  onNote: (v: string) => void;
  onTipCents: (v: number) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmOrderSheet({
  open,
  items,
  lines,
  currency = "PEN",
  note,
  tipCents,
  loading,
  onNote,
  onTipCents,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useLocaleCtx();

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  const subtotalCents = useMemo(() => {
    let s = 0;
    for (const l of lines) {
      const it = byId.get(l.itemId);
      if (!it) continue;
      s += (it.price_cents || 0) * (l.qty || 1);
    }
    return s;
  }, [byId, lines]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid grid-rows-[1fr_auto] bg-black/40 backdrop-blur-sm animate-in fade-in" onClick={onCancel}>
      <div />
      <div
        className="sheet radius-lg mx-auto mb-2 w-full max-w-[540px] p-4 shadow-sheet animate-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold">{t("cart.title")}</div>
          <button className="btn-ghost radius-md px-3 py-2 text-sm" onClick={onCancel}>✕</button>
        </div>

        <div className="max-h-72 overflow-auto pr-1">
          <ul className="space-y-3">
            {lines.map((l, idx) => {
              const it = byId.get(l.itemId);
              const unit = it?.price_cents ?? 0;
              const lineTotal = unit * (l.qty || 1);
              return (
                <li key={`${l.itemId}-${idx}`} className="glass radius-md p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{it?.name ?? "Item"}</div>
                      {it?.descr ? (
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1">{it.descr}</div>
                      ) : null}
                      {it?.prep_minutes ? (
                        <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                          ~{it.prep_minutes} {t("common.minutes_short")}
                        </div>
                      ) : null}
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">x{l.qty}</div>
                      <div className="text-sm font-semibold">
                        {CURRENCY.format(lineTotal, currency)}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-4">
          <NoteAndTip
            subtotalCents={subtotalCents}
            currency={currency}
            note={note}
            tipCents={tipCents}
            onNote={onNote}
            onTipCents={onTipCents}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost radius-md py-3" onClick={onCancel}>
            {t("common.cancel")}
          </button>
          <button
            type="button"
            className="btn-primary radius-md py-3 disabled:opacity-60"
            onClick={onConfirm}
            disabled={loading || lines.length === 0}
          >
            {loading ? t("common.loading") : t("common.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
