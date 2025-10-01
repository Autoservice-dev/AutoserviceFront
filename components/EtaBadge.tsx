// components/EtaBadge.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { humanCountdown, formatTime } from "../lib/time";
import { useLocaleCtx } from "../providers/LocaleProvider";

type Props = {
  etaMinutes?: number | null;
  etaAt?: string | Date | null;
  timeZone?: string;
  localeOverride?: string;
  compact?: boolean;
  className?: string;
};

export default function EtaBadge({
  etaMinutes,
  etaAt,
  timeZone = "America/Lima",
  localeOverride,
  compact = false,
  className = "",
}: Props) {
  const { t } = useLocaleCtx();
  const [now, setNow] = useState<Date>(new Date());

  const target = useMemo<Date | null>(() => {
    if (etaAt) return new Date(etaAt);
    if (etaMinutes != null) return new Date(Date.now() + Math.max(0, etaMinutes) * 60_000);
    return null;
  }, [etaAt, etaMinutes]);

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(id);
  }, [target]);

  const remain = useMemo(() => {
    if (!target) return "";
    return humanCountdown(target);
  }, [target, now]);

  const readyAtLabel = useMemo(() => {
    if (!target) return "";
    const loc = localeOverride || (typeof navigator !== "undefined" ? navigator.language : "es-PE");
    return formatTime(target, loc, timeZone);
  }, [target, timeZone, localeOverride, now]);

  const isPast = useMemo(() => {
    if (!target) return false;
    return target.getTime() - now.getTime() <= 0;
  }, [target, now]);

  return (
    <div
      className={[
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold glass",
        "transition-transform pressable",
        className,
      ].join(" ")}
      role="status"
      aria-live="polite"
    >
      <span aria-hidden className="inline-block">{isPast ? "✅" : "⏳"}</span>
      {isPast ? (
        <span>{t("order.status.ready")}</span>
      ) : (
        <>
          <span>{compact ? remain : t("order.eta", { minutes: remain, u: t("common.minutes_short") })}</span>
          {!compact && (
            <span className="text-neutral-500 dark:text-neutral-400">· {t("common.ready_at", { time: readyAtLabel })}</span>
          )}
        </>
      )}
    </div>
  );
}
