// lib/config.ts
export const APP = {
    name: "Autoservice",
    tagline: "Order & Pay at the Table",
    version: "0.1.0",
  } as const;
  
  export const ENV = {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    edgeBaseUrl: process.env.NEXT_PUBLIC_EDGE_BASE_URL ?? "",
    trackRefreshMs: Number(process.env.NEXT_PUBLIC_TRACK_REFRESH_MS ?? 10000),
    kitchenKey: process.env.KITCHEN_KEY ?? "",
  } as const;
  
  export type OrderStatus = "PENDING" | "IN_PREP" | "READY" | "SERVED" | "CANCELED";
  
  export const ORDER = {
    statuses: ["PENDING", "IN_PREP", "READY", "SERVED", "CANCELED"] as OrderStatus[],
    steps: [
      { key: "PENDING", i18n: "order.status.pending" },
      { key: "IN_PREP", i18n: "order.status.in_prep" },
      { key: "READY", i18n: "order.status.ready" },
      { key: "SERVED", i18n: "order.status.served" },
    ] as const,
    eta: {
      minMinutes: 8,
      maxMinutes: 30,
      queueWindowMinutes: 20,
      queuePenaltyPerOrderMinutes: 2,
    },
  } as const;
  
  export const DB = {
    tables: {
      tenants: "tenants",
      tables: "tables",
      categories: "categories",
      items: "items",
      orders: "orders",
      orderItems: "order_items",
    },
    fields: {
      tenantId: "tenant_id",
      tableId: "table_id",
      categoryId: "category_id",
      status: "status",
      dayKey: "day_key",
      createdAt: "created_at",
      isActive: "is_active",
      isAvailable: "is_available",
    },
  } as const;
  
  export const REALTIME = {
    channelForTenantOrders: (tenantId: string) => `orders-${tenantId}`,
    filterForTenantOrders: (tenantId: string) => `tenant_id=eq.${tenantId}`,
    filterForOrderId: (orderId: string) => `id=eq.${orderId}`,
  } as const;
  
  export const ROUTES = {
    menu: (tenant: string, table?: string) => (table ? `/m/${tenant}/t/${table}` : `/m/${tenant}`),
    track: (code: string) => `/track/${code}`,
    kitchen: (tenant: string, key?: string) =>
      key ? `/kitchen?tenant=${encodeURIComponent(tenant)}&key=${encodeURIComponent(key)}` : `/kitchen?tenant=${encodeURIComponent(tenant)}`,
  } as const;
  
  export const STORAGE = {
    cart: "autoservice.cart",
    locale: "autoservice.locale",
    theme: "autoservice.theme",
  } as const;
  
  export const I18N = {
    defaultLocale: "es",
    locales: ["es", "en"] as const,
    ns: ["common", "menu", "cart", "order", "kitchen"] as const,
    fallback: "es",
  } as const;
  
  export const THEME = {
    default: "system",
    options: ["light", "dark", "system"] as const,
  } as const;
  
  export const UI = {
    container: { maxWidth: 540, paddingX: 16 },
    radius: { sm: 10, md: 14, lg: 20 },
    elevation: {
      card: "0 10px 25px rgba(0,0,0,.08)",
      sheet: "0 18px 40px rgba(0,0,0,.12)",
    },
  } as const;
  
  export const ANIMATION = {
    duration: { xs: 120, sm: 180, md: 240, lg: 320 },
    easing: {
      inOut: "cubic-bezier(.22,.61,.36,1)",
      outBack: "cubic-bezier(.18,.89,.32,1.28)",
    },
    spring: {
      soft: { type: "spring", stiffness: 220, damping: 26, mass: 0.8 } as const,
      pop: { type: "spring", stiffness: 420, damping: 24, mass: 0.6 } as const,
    },
    micro: { scaleHover: 1.02, scaleTap: 0.98 },
  } as const;
  
  export const CURRENCY = {
    default: "PEN",
    localeFor: (currency: string) => (currency === "PEN" ? "es-PE" : currency === "USD" ? "en-US" : "es-ES"),
    format: (cents: number, currency = "PEN", locale?: string) =>
      new Intl.NumberFormat(locale ?? (currency === "PEN" ? "es-PE" : "en-US"), {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format((cents ?? 0) / 100),
  } as const;
  
  export const MEDIA = {
    images: {
      placeholder: "/demo.jpg",
      logoFallback: "/logo.svg",
    },
  } as const;
  
  export const FEATURE_FLAGS = {
    enableTips: true,
    enableNotes: true,
    enableRealtimeTracking: true,
    enablePaymentsMP: false,
  } as const;
  