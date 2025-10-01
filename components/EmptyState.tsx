// components/EmptyState.tsx
"use client";

import Image from "next/image";

type Props = {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  onCta?: () => void;
  illustrationSrc?: string;
};

export default function EmptyState({
  title = "Nada por aquí",
  subtitle = "Aún no hay contenido disponible. Vuelve más tarde.",
  ctaLabel,
  onCta,
  illustrationSrc = "/demo.jpg",
}: Props) {
  return (
    <div className="glass radius-lg mx-auto flex w-full max-w-sm flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="relative h-28 w-28 overflow-hidden rounded-2xl shadow-soft">
        <Image
          src={illustrationSrc}
          alt="empty"
          fill
          className="object-cover opacity-90"
          sizes="112px"
          priority
        />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold leading-tight">{title}</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>
      </div>
      {ctaLabel && onCta ? (
        <button
          type="button"
          className="btn-primary radius-md px-4 py-2 text-sm"
          onClick={onCta}
        >
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}
