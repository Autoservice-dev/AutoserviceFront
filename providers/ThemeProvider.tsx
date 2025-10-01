// providers/ThemeProvider.tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";
import { THEME, STORAGE } from "../lib/config";

type Props = {
  children: React.ReactNode;
  defaultTheme?: ThemeProviderProps["defaultTheme"];
  enableSystem?: boolean;
  attribute?: ThemeProviderProps["attribute"];
};

export default function ThemeProvider({
  children,
  defaultTheme = THEME.default,
  enableSystem = true,
  attribute = "class",
}: Props) {
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      storageKey={STORAGE.theme}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
