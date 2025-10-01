// components/NoteAndTip.tsx
"use client";

import { useMemo, useState } from "react";
import { CURRENCY } from "../lib/config";
import type { CurrencyCode } from "../lib/types";
import { useLocaleCtx } from "../providers/LocaleProvider";

type Props = {
  subtotalCents: number;
  currency?: CurrencyCode;
  note: string;
  tipCents: number;
  onNote: (v: string) => void;
  onTipCents: (v: number) => void;
  quickPercents?: number[];
};

export default function NoteAndTip({
  subtotalCents,
  currency = "PEN",
  note,
  tipCents,
  onNote,
  onTipCents,
  quickPercents = [0, 5, 10, 15],
}: Props) {
  const { t } = useLocaleCtx();
  const [focused, setFocused] = useState(false);

  const totalCents = useMemo(() => Math.max(0, (subtotalCents || 0) + (tipCents || 0)), [subtotalCents, tipCents]);
  const tipFrom = (pct: number) => Math.round((subtotalCents || 0) * (pct / 100));

  return (
    <div className="glass radius-lg p-4 space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium">{t("cart.tip")}</label>
        <div className="flex flex-wrap items-center gap-2">
          {quickPercents.map((p) => {
            const amt = tipFrom(p);
            const active = tipCents === amt;
            return (
              <button
                key={p}
                type="button"
                className={`pressable rounded-full px-3 py-2 text-sm ${active ? "bg-black text-white dark:bg-white dark:text-black" : "bg-black/5 dark:bg-white/10"}`}
                onClick={() => onTipCents(amt)}
              >
                {p}%
              </button>
            );
          })}
          <div className="ml-auto text-sm">
            <span className="text-neutral-500 dark:text-neutral-400 mr-2">{t("cart.subtotal")}:</span>
            <span className="font-medium">{CURRENCY.format(subtotalCents, currency)}</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="glass radius-md flex items-center justify-between px-3 py-2">
            <span className="text-sm text-neutral-600 dark:text-neutral-300">{t("cart.tip")}</span>
            <span className="font-semibold">{CURRENCY.format(tipCents || 0, currency)}</span>
          </div>
          <div className="glass radius-md flex items-center justify-between px-3 py-2">
            <span className="text-sm font-semibold">{t("cart.total")}</span>
            <span className="font-semibold">{CURRENCY.format(totalCents, currency)}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">{t("cart.note_placeholder")}</label>
        <div
          className={`radius-md border transition-colors ${focused ? "border-black/30 dark:border-white/40" : "border-black/10 dark:border-white/15"} bg-black/5 dark:bg-white/10`}
        >
          <textarea
            value={note}
            onChange={(e) => onNote(e.target.value.slice(0, 240))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            rows={3}
            className="w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-neutral-500"
            placeholder={t("cart.note_placeholder")}
          />
          <div className="flex items-center justify-end px-3 pb-2">
            <span className="text-xs text-neutral-500">{note.length}/240</span>
          </div>
        </div>
      </div>
    </div>
  );
}
