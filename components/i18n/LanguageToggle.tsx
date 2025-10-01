// components/i18n/LanguageToggle.tsx
"use client";

import { useMemo } from "react";
import { useLocaleCtx } from "../../providers/LocaleProvider";

export default function LanguageToggle() {
  const { locale, toggleLocale, t } = useLocaleCtx();
  const next = useMemo(() => (locale === "es" ? "EN" : "ES"), [locale]);

  return (
    <button
      type="button"
      aria-label={t("common.language")}
      className="pressable btn-ghost radius-md px-3 py-2 text-xs font-semibold"
      onClick={toggleLocale}
    >
      {next}
    </button>
  );
}
