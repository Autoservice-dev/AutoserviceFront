// providers/LocaleProvider.tsx
"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useLocale } from "../hooks/useLocale";
import type { Locale } from "../lib/types";
import { I18N } from "../lib/config";

type Vars = Record<string, string | number | null | undefined>;

type Ctx = {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, vars?: Vars) => string;
  tn: (ns: (typeof I18N.ns)[number], key: string, vars?: Vars) => string;
};

const LocaleCtx = createContext<Ctx | null>(null);

export default function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { locale, setLocale, toggleLocale, t, tn } = useLocale();
  const value = useMemo<Ctx>(() => ({ locale, setLocale, toggleLocale, t, tn }), [locale, setLocale, toggleLocale, t, tn]);
  return <LocaleCtx.Provider value={value}>{children}</LocaleCtx.Provider>;
}

export const useLocaleCtx = () => {
  const ctx = useContext(LocaleCtx);
  if (!ctx) throw new Error("useLocaleCtx must be used within LocaleProvider");
  return ctx;
}
