// components/ItemCard.tsx
"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Item, CartLineInput, CurrencyCode } from "../lib/types";
import { CURRENCY } from "../lib/config";
import { useLocaleCtx } from "../providers/LocaleProvider";

type Props = {
  item: Item;
  currency?: CurrencyCode;
  onAdd: (line: CartLineInput) => void;
};

export default function ItemCard({ item, currency = "PEN", onAdd }: Props) {
  const { t } = useLocaleCtx();
  const [qty, setQty] = useState(1);

  const priceLabel = useMemo(
    () => CURRENCY.format(item.price_cents, currency),
    [item.price_cents, currency]
  );

  const disabled = !item.is_available;

  const add = () => {
    if (disabled) return;
    onAdd({ itemId: item.id, qty, variantId: null, addons: [] });
    setQty(1);
  };

  return (
    <div className="card pressable overflow-hidden">
      <div className="relative h-36 w-full">
        <Image
          src={item.image_url || "/demo.jpg"}
          alt={item.name}
          fill
          className={`object-cover ${disabled ? "grayscale opacity-60" : ""}`}
          sizes="(max-width: 600px) 100vw, 600px"
        />
        {disabled && (
          <div className="absolute right-2 top-2 badge">
            {t("menu.unavailable")}
          </div>
        )}
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold leading-tight">
              {item.name}
            </h3>
            {item.descr && (
              <p className="mt-1 line-clamp-2 text-sm text-neutral-500 dark:text-neutral-400">
                {item.descr}
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <div className="font-semibold">{priceLabel}</div>
            {item.prep_minutes ? (
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                ~{item.prep_minutes} {t("common.minutes_short")}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10">
            <button
              type="button"
              aria-label="-"
              className="px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={disabled}
            >
              −
            </button>
            <div className="w-8 text-center text-sm font-medium">{qty}</div>
            <button
              type="button"
              aria-label="+"
              className="px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              disabled={disabled}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className={`btn btn-primary radius-md px-4 py-2 ${disabled ? "opacity-50 pointer-events-none" : ""}`}
            onClick={add}
          >
            {disabled ? t("menu.unavailable") : t("menu.add")}
          </button>
        </div>
      </div>
    </div>
  );
}
