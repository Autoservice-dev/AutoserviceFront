// components/CategoryTabs.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "../lib/types";

type Props = {
  categories: Category[];
  activeId?: string | null;
  onChange?: (id: string) => void;
};

export default function CategoryTabs({ categories, activeId, onChange }: Props) {
  const [current, setCurrent] = useState<string>(() => activeId || categories[0]?.id || "");
  const listRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeId) setCurrent(activeId);
  }, [activeId]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${current}"]`);
    const ink = inkRef.current;
    if (el && ink) {
      const { offsetLeft, offsetWidth } = el;
      ink.style.width = `${offsetWidth}px`;
      ink.style.transform = `translateX(${offsetLeft}px)`;
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [current, categories]);

  const select = (id: string) => {
    setCurrent(id);
    onChange?.(id);
  };

  return (
    <div className="relative w-full overflow-hidden">
      <div
        ref={listRef}
        className="no-scrollbar relative flex w-full snap-x snap-mandatory items-center gap-2 overflow-x-auto px-2 py-2"
      >
        {categories.map((c) => {
          const active = c.id === current;
          return (
            <button
              key={c.id}
              data-id={c.id}
              type="button"
              aria-selected={active}
              className={`pressable whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-200 dark:hover:bg-white/15"
              }`}
              onClick={() => select(c.id)}
            >
              {c.name}
            </button>
          );
        })}
        <div
          ref={inkRef}
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-2 h-[2px] rounded bg-black/80 transition-all duration-300 ease-[cubic-bezier(.22,.61,.36,1)] dark:bg-white/80"
          style={{ width: 0, transform: "translateX(0px)" }}
        />
      </div>
    </div>
  );
}
