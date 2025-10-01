// app/layout.tsx
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { APP, UI, THEME } from "../lib/config";
import ThemeProvider from "../providers/ThemeProvider";
import LocaleProvider from "../providers/LocaleProvider";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: `${APP.name} · ${APP.tagline}`,
  description: APP.tagline,
  applicationName: APP.name,
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased min-h-svh bg-white text-neutral-900 dark:bg-black dark:text-neutral-100 selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black transition-colors duration-300`}
      >
        {/* Overlay decorativo: opacidad 0 en light, activo solo en dark */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 opacity-0 dark:opacity-[0.12] [mask-image:radial-gradient(50%_50%_at_50%_0%,#000_0%,transparent_70%)]"
          style={{
            background:
              "radial-gradient(1500px 800px at 50% -20%, #60a5fa 0%, transparent 40%), radial-gradient(1200px 600px at 80% -10%, #f472b6 0%, transparent 35%), radial-gradient(900px 500px at 20% -10%, #34d399 0%, transparent 30%)",
          }}
        />

        <ThemeProvider attribute="class" defaultTheme={THEME.default} enableSystem>
          <LocaleProvider>
            <main
              className="mx-auto w-full"
              style={{ maxWidth: UI.container.maxWidth, paddingInline: UI.container.paddingX }}
            >
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out">
                {children}
              </div>
            </main>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
