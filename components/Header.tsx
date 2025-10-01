// components/Header.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { APP } from "../lib/config";
import { useLocaleCtx } from "../providers/LocaleProvider";

const ThemeToggle = dynamic(() => import("./theme/ThemeToggle").then(m => (m as any).default ?? (() => null)), { ssr: false });
const LanguageToggle = dynamic(() => import("./i18n/LanguageToggle").then(m => (m as any).default ?? (() => null)), { ssr: false });

type Props = {
  logoUrl?: string | null;
  title?: string | null;
  subtitle?: string | null;
  backHref?: string;
};

export default function Header({ logoUrl = "/logo.svg", title, subtitle, backHref }: Props) {
  const { t } = useLocaleCtx();

  return (
    <header className="sticky top-0 z-20 backdrop-blur glass rounded-b-3xl border-b border-black/5 dark:border-white/10">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          {backHref ? (
            <Link href={backHref} aria-label={t("common.back")} className="pressable btn-ghost radius-md px-3 py-2">
              <span className="inline-block rotate-180">➔</span>
            </Link>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8 overflow-hidden radius-md shadow-soft">
              <Image src={logoUrl || "/logo.svg"} alt={title || APP.name} fill className="object-cover" sizes="32px" priority />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">{title || APP.name}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{subtitle || APP.tagline}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
