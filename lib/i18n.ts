// lib/i18n.ts
import { I18N, STORAGE } from "./config";
import type { Locale } from "./types";
import es from "../locales/es.json";
import en from "../locales/en.json";

type Dict = Record<string, unknown>;
type Vars = Record<string, string | number | null | undefined>;

const dicts: Record<Locale, Dict> = {
  es: (es as unknown) as Dict,
  en: (en as unknown) as Dict,
};

let current: Locale = (I18N.defaultLocale as Locale) ?? "es";

const getStore = () => (typeof window !== "undefined" ? window.localStorage : null);

const read = (obj: Dict, path: string): unknown =>
  path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Dict)) return (acc as Dict)[key];
    return undefined;
  }, obj);

const fmt = (val: unknown, vars?: Vars): string => {
  if (val == null) return "";
  let s = String(val);
  if (!vars) return s;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(new RegExp(`{${k}}`, "g"), v == null ? "" : String(v));
  return s;
};

export const getLocale = (): Locale => current;

export const setLocale = (loc: string) => {
  const allowed = (I18N.locales as readonly string[]).includes(loc)
    ? (loc as Locale)
    : ((I18N.fallback as Locale) ?? "es");
  current = allowed;
  const ls = getStore();
  if (ls) ls.setItem(STORAGE.locale, current);
  listeners.forEach((l) => l(current));
};

export const detectLocale = (): Locale => {
  const ls = getStore();
  const saved = (ls?.getItem(STORAGE.locale) as string | null) ?? null;
  if (saved && (I18N.locales as readonly string[]).includes(saved)) {
    current = saved as Locale;
    return current;
  }
  if (typeof navigator !== "undefined") {
    const cand = (navigator.language || navigator.languages?.[0] || "").slice(0, 2);
    if ((I18N.locales as readonly string[]).includes(cand)) {
      current = cand as Locale;
      return current;
    }
  }
  current = (I18N.defaultLocale as Locale) ?? "es";
  return current;
};

export const t = (key: string, vars?: Vars): string => {
  const valCurr = read(dicts[current], key);
  if (typeof valCurr === "string") return fmt(valCurr, vars);
  const fallback = (I18N.fallback as Locale) ?? "es";
  const valFallback = read(dicts[fallback], key);
  if (typeof valFallback === "string") return fmt(valFallback, vars);
  return key;
};

export const tn = (ns: (typeof I18N.ns)[number], key: string, vars?: Vars): string => t(`${ns}.${key}`, vars);

type Listener = (loc: Locale) => void;
const listeners = new Set<Listener>();

export const onLocaleChange = (fn: Listener) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const initI18n = () => {
  const before = current;
  const loc = detectLocale();
  if (before !== loc) listeners.forEach((l) => l(loc));
};

export const i18n = {
  getLocale,
  setLocale,
  detectLocale,
  init: initI18n,
  t,
  tn,
  onChange: onLocaleChange,
};
