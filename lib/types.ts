// lib/types.ts
export type ID = string;
export type ISODate = string;
export type Locale = "es" | "en";
export type ThemeMode = "light" | "dark" | "system";
export type CurrencyCode = "PEN" | "USD" | "EUR";
export type OrderStatus = "PENDING" | "IN_PREP" | "READY" | "SERVED" | "CANCELED";

export type Slug = string;
export type TableCode = string;
export type MoneyCents = number;

export type VariantDef = {
  id: string;
  label: string;
  priceDeltaCents?: MoneyCents;
};

export type AddonDef = {
  id: string;
  label: string;
  priceCents: MoneyCents;
  maxQty?: number;
};

export type OptionsSchema = {
  variants?: VariantDef[];
  addons?: AddonDef[];
};

export type Tenant = {
  id: ID;
  slug: Slug;
  name: string;
  currency: CurrencyCode;
  timezone: string;
  prep_policy?: Record<string, unknown> | null;
  created_at?: ISODate;
};

export type Table = {
  id: ID;
  tenant_id: ID;
  code: TableCode;
  is_active: boolean;
  created_at?: ISODate;
};

export type Category = {
  id: ID;
  tenant_id: ID;
  name: string;
  sort: number;
  is_active: boolean;
  created_at?: ISODate;
};

export type Item = {
  id: ID;
  tenant_id: ID;
  category_id: ID;
  name: string;
  descr?: string | null;
  price_cents: MoneyCents;
  image_url?: string | null;
  is_available: boolean;
  options_json?: OptionsSchema | null;
  prep_minutes?: number | null;
  sort: number;
  created_at?: ISODate;
};

export type Order = {
  id: ID;
  tenant_id: ID;
  table_id: ID;
  number: number;
  status: OrderStatus;
  subtotal_cents: MoneyCents;
  tip_cents: MoneyCents;
  tax_cents: MoneyCents;
  total_cents: MoneyCents;
  customer_note?: string | null;
  eta_minutes?: number | null;
  eta_at?: ISODate | null;
  tracking_code: string;
  day_key: string;
  created_at: ISODate;
  paid_at?: ISODate | null;
  served_at?: ISODate | null;
};

export type OrderItem = {
  id: ID;
  order_id: ID;
  item_id: ID;
  name_snapshot: string;
  price_cents_snapshot: MoneyCents;
  qty: number;
  options_json?: {
    variantId?: string | null;
    addons?: { id: string; qty: number }[];
  } | null;
  total_line_cents: MoneyCents;
};

export type CartLineInput = {
  itemId: ID;
  qty: number;
  variantId?: string | null;
  addons?: { id: string; qty: number }[];
  note?: string;
};

export type CartState = {
  tenantSlug: Slug;
  tableCode: TableCode;
  lines: CartLineInput[];
  tipCents?: MoneyCents;
  note?: string;
  subtotalCents: MoneyCents;
  totalCents: MoneyCents;
  updatedAt: number;
};

export type CreateOrderBody = {
  tenantSlug: Slug;
  tableCode: TableCode;
  lines: CartLineInput[];
  tipCents?: MoneyCents;
  note?: string;
};

export type CreateOrderResult = {
  orderId: ID;
  trackingCode: string;
  number: number;
  etaMinutes: number;
  etaAt: ISODate;
  totalCents: MoneyCents;
};

export type OrderStatusResult = {
  status: OrderStatus;
  etaMinutes: number | null;
  etaAt: ISODate | null;
  number: number;
  tableCode?: TableCode;
};

export type KitchenUpdateBody = {
  orderId: ID;
  nextStatus: Extract<OrderStatus, "IN_PREP" | "READY" | "SERVED" | "CANCELED">;
};

export type RealtimeEventType = "INSERT" | "UPDATE" | "DELETE";

export type RealtimeOrderEvent = {
  type: RealtimeEventType;
  new?: Order;
  old?: Order;
};

export type Step = {
  key: OrderStatus | string;
  i18n: string;
};

export type MenuData = {
  categories: Category[];
  items: Item[];
};

export type TrackingData = {
  order: Pick<Order, "id" | "status" | "eta_minutes" | "eta_at" | "number" | "tracking_code">;
};

export type ThemeConfig = {
  mode: ThemeMode;
};

export type LocaleConfig = {
  locale: Locale;
};

export type MPPreferenceBody = {
  title: string;
  quantity: number;
  unit_price: number;
  currency_id: CurrencyCode;
  external_reference: string;
  notification_url: string;
  success_url: string;
  failure_url: string;
  pending_url: string;
};
