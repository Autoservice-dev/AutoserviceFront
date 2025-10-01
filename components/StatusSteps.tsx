// components/StatusSteps.tsx
"use client";

import { useMemo } from "react";
import { ORDER } from "../lib/config";
import type { OrderStatus } from "../lib/types";
import { useLocaleCtx } from "../providers/LocaleProvider";

type Props = {
  status: OrderStatus;
  className?: string;
  withLabels?: boolean;
};

export default function StatusSteps({ status, className = "", withLabels = true }: Props) {
  const { tn } = useLocaleCtx();
  const steps = ORDER.steps.map(s => ({ key: s.key as OrderStatus, label: tn("order", `status.${labelKey(s.key)}`) }));

  const activeIndex = useMemo(
    () => Math.max(0, steps.findIndex(s => s.key === status)),
    [status, steps]
  );

  const progress = useMemo(
    () => (steps.length > 1 ? (activeIndex / (steps.length - 1)) * 100 : 0),
    [activeIndex, steps.length]
  );

  return (
    <div className={`w-full ${className}`}>
      <div className="relative h-1.5 rounded-full bg-black/10 dark:bg-white/10">
        <div
          className="absolute left-0 top-0 h-1.5 rounded-full bg-black transition-all duration-300 ease-[cubic-bezier(.22,.61,.36,1)] dark:bg-white"
          style={{ width: `${progress}%` }}
          aria-hidden
        />
      </div>

      <div className="relative mt-3 grid grid-cols-4 items-start">
        {steps.map((s, idx) => {
          const done = idx < activeIndex;
          const active = idx === activeIndex;
          return (
            <div key={s.key} className="flex flex-col items-center gap-2">
              <div
                className={[
                  "grid place-items-center h-7 w-7 rounded-full text-xs font-semibold transition-transform",
                  active ? "scale-105 bg-black text-white dark:bg-white dark:text-black" : "bg-black/5 dark:bg-white/10 text-neutral-600 dark:text-neutral-200",
                  done ? "ring-2 ring-black/20 dark:ring-white/20" : "",
                ].join(" ")}
                aria-current={active ? "step" : undefined}
              >
                {idx + 1}
              </div>
              {withLabels && (
                <div className={`text-center text-[11px] leading-tight ${active ? "font-semibold" : "text-neutral-500 dark:text-neutral-400"}`}>
                  {s.label}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function labelKey(k: string) {
  switch (k) {
    case "PENDING":
      return "pending";
    case "IN_PREP":
      return "in_prep";
    case "READY":
      return "ready";
    case "SERVED":
      return "served";
    case "CANCELED":
      return "canceled";
    default:
      return k.toLowerCase();
  }
}
