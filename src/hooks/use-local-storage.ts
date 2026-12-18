import { useCallback, useEffect, useState } from "react";

/** State yang disimpan di localStorage (aman untuk SSR: nilai awal dipakai sampai mount). */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // abaikan data rusak
    }
  }, [key]);
  const set = useCallback((next: T) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // penyimpanan penuh/diblokir
    }
  }, [key]);
  return [value, set] as const;
}
