// hooks/useQueryParams.ts
"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Val = string | number | boolean | null | undefined;
type SetOpts = { replace?: boolean };

export default function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const params = useMemo(() => new URLSearchParams(sp?.toString()), [sp]);

  const toUrl = useCallback((p: URLSearchParams) => {
    const q = p.toString();
    return q ? `${pathname}?${q}` : pathname;
  }, [pathname]);

  const navigate = useCallback((p: URLSearchParams, opts?: SetOpts) => {
    const url = toUrl(p);
    if (opts?.replace) router.replace(url);
    else router.push(url);
  }, [router, toUrl]);

  const get = useCallback((k: string) => params.get(k), [params]);
  const getAll = useCallback((k: string) => params.getAll(k), [params]);
  const has = useCallback((k: string) => params.has(k), [params]);

  const set = useCallback((k: string, v: Val, opts?: SetOpts) => {
    const next = new URLSearchParams(params.toString());
    if (v === null || v === undefined || v === "" || v === false) next.delete(k);
    else next.set(k, String(v));
    navigate(next, opts);
  }, [params, navigate]);

  const sets = useCallback((entries: Record<string, Val>, opts?: SetOpts) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(entries).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "" || v === false) next.delete(k);
      else next.set(k, String(v));
    });
    navigate(next, opts);
  }, [params, navigate]);

  const remove = useCallback((k: string, opts?: SetOpts) => {
    const next = new URLSearchParams(params.toString());
    next.delete(k);
    navigate(next, opts);
  }, [params, navigate]);

  const clear = useCallback((opts?: SetOpts) => {
    const next = new URLSearchParams();
    navigate(next, opts);
  }, [navigate]);

  return { params, get, getAll, has, set, sets, remove, clear };
}
