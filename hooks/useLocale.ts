// hooks/useLocale.ts
import { useEffect, useMemo, useState, useCallback } from "react";
import { i18n } from "../lib/i18n";
import type { Locale } from "../lib/types";

export const useLocale = () => {
  const [locale, setLocalState] = useState<Locale>(i18n.detectLocale());

  useEffect(() => {
    i18n.init();
    const off = i18n.onChange((loc) => setLocalState(loc));
    return () => {
      off();
    };
  }, []);

  const setLocale = useCallback((loc: Locale) => i18n.setLocale(loc), []);
  const toggleLocale = useCallback(() => setLocale(locale === "es" ? "en" : "es"), [locale, setLocale]);

  const t = useMemo(() => i18n.t, []);
  const tn = useMemo(() => i18n.tn, []);

  return { locale, setLocale, toggleLocale, t, tn };
};
