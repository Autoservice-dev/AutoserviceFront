// hooks/useCart.ts
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STORAGE } from "../lib/config";
import type { CartLineInput, CartState, Item, MoneyCents, Slug, TableCode } from "../lib/types";

type Pricer = (opts: { item: Item; variantId?: string | null; addons?: { id: string; qty: number }[] }) => MoneyCents;

const isBrowser = () => typeof window !== "undefined";
const ls = () => (isBrowser() ? window.localStorage : null);

const emptyState = (tenantSlug = "" as Slug, tableCode = "" as TableCode): CartState => ({
  tenantSlug,
  tableCode,
  lines: [],
  tipCents: 0,
  note: "",
  subtotalCents: 0,
  totalCents: 0,
  updatedAt: Date.now(),
});

const keyFor = (l: Pick<CartLineInput, "itemId" | "variantId" | "addons">) => {
  const a = (l.addons ?? []).map(a => `${a.id}:${a.qty}`).sort().join("|");
  return `${l.itemId}__${l.variantId ?? ""}__${a}`;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function useCart(initial?: { tenantSlug?: Slug; tableCode?: TableCode }) {
  const [state, setState] = useState<CartState>(() => {
    const cached = ls()?.getItem(STORAGE.cart);
    if (cached) {
      try {
        return JSON.parse(cached) as CartState;
      } catch {}
    }
    return emptyState(initial?.tenantSlug as Slug, initial?.tableCode as TableCode);
  });

  const pricerRef = useRef<Pricer | null>(null);

  const persist = useCallback((next: CartState) => {
    setState(next);
    ls()?.setItem(STORAGE.cart, JSON.stringify(next));
  }, []);

  const touch = useCallback(
    (mutate: (draft: CartState) => void) => {
      const draft = clone(state);
      mutate(draft);
      draft.updatedAt = Date.now();
      persist(draft);
    },
    [state, persist]
  );

  const hydrate = useCallback((tenantSlug: Slug, tableCode: TableCode) => {
    touch(d => {
      d.tenantSlug = tenantSlug;
      d.tableCode = tableCode;
    });
  }, [touch]);

  const clear = useCallback(() => persist(emptyState(state.tenantSlug as Slug, state.tableCode as TableCode)), [persist, state.tenantSlug, state.tableCode]);

  const setNote = useCallback((note: string) => touch(d => { d.note = note.slice(0, 240); }), [touch]);

  const setTipCents = useCallback((tip: MoneyCents) => touch(d => { d.tipCents = Math.max(0, Math.round(tip || 0)); }), [touch]);

  const add = useCallback((line: CartLineInput) => {
    touch(d => {
      const k = keyFor(line);
      const existing = d.lines.find(l => keyFor(l) === k);
      if (existing) {
        existing.qty = Math.min(99, existing.qty + (line.qty || 1));
      } else {
        d.lines.push({ ...line, qty: Math.min(99, Math.max(1, line.qty || 1)) });
      }
    });
  }, [touch]);

  const setQty = useCallback((target: CartLineInput, qty: number) => {
    touch(d => {
      const k = keyFor(target);
      const l = d.lines.find(x => keyFor(x) === k);
      if (!l) return;
      if (qty <= 0) d.lines = d.lines.filter(x => keyFor(x) !== k);
      else l.qty = Math.min(99, Math.max(1, Math.round(qty)));
    });
  }, [touch]);

  const remove = useCallback((target: CartLineInput) => {
    touch(d => {
      const k = keyFor(target);
      d.lines = d.lines.filter(x => keyFor(x) !== k);
    });
  }, [touch]);

  const setPricer = useCallback((fn: Pricer) => {
    pricerRef.current = fn;
  }, []);

  const repriceWithItems = useCallback((items: Item[]) => {
    const byId = new Map(items.map(i => [i.id, i]));
    touch(d => {
      let subtotal = 0;
      for (const l of d.lines) {
        const item = byId.get(l.itemId);
        if (!item) continue;
        const unit = pricerRef.current
          ? pricerRef.current({ item, variantId: l.variantId, addons: l.addons })
          : item.price_cents;
        subtotal += unit * l.qty;
      }
      d.subtotalCents = Math.max(0, subtotal);
      d.totalCents = Math.max(0, subtotal + (d.tipCents || 0));
    });
  }, [touch]);

  const lineCount = useMemo(() => state.lines.reduce((n, l) => n + l.qty, 0), [state.lines]);

  useEffect(() => {
    if (!state.tenantSlug || !state.tableCode) return;
    ls()?.setItem(STORAGE.cart, JSON.stringify(state));
  }, [state]);

  return {
    state,
    hydrate,
    clear,
    add,
    setQty,
    remove,
    setNote,
    setTipCents,
    setPricer,
    repriceWithItems,
    lineCount,
  };
}
