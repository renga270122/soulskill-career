import { useEffect, useState } from "react";

/**
 * The value once it has stopped changing for `ms`. A change of `key` (another
 * document, template or setting) passes through at once, so only typing waits.
 */
export function useDebouncedValue<T>(value: T, ms: number, key: unknown = null): T {
  const [settled, setSettled] = useState({ value, key });
  useEffect(() => {
    const timer = setTimeout(() => setSettled({ value, key }), ms);
    return () => clearTimeout(timer);
  }, [value, key, ms]);
  return Object.is(settled.key, key) ? settled.value : value;
}
