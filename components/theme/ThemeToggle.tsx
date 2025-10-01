// components/theme/ThemeToggle.tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";

const ORDER: Array<"light" | "dark" | "system"> = ["light", "dark", "system"];

export default function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const selected = (theme as "light" | "dark" | "system") || "system";
  const effective = useMemo<"light" | "dark">(() => {
    if (!mounted) return "light";
    return selected === "system" ? (systemTheme === "dark" ? "dark" : "light") : selected;
  }, [mounted, selected, systemTheme]);

  const icon = effective === "dark" ? "☾" : "☀︎";
  const nextTheme = ORDER[(ORDER.indexOf(selected) + 1) % ORDER.length];

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      title={`Theme: ${selected} → ${nextTheme}`}
      className="pressable btn-ghost radius-md px-3 py-2 text-xs font-semibold"
      onClick={() => setTheme(nextTheme)}
      disabled={!mounted}
    >
      {icon}
    </button>
  );
}
