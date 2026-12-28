import { useCallback, useEffect, useState } from 'react';
import { Lang } from '../types/content';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function usePersistedState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readJson(key, fallback));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function useAppLang(storageKey: string, defaultLang: Lang) {
  const [lang, setLang] = usePersistedState<Lang>(storageKey, defaultLang);
  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  }, [setLang]);
  return { lang, setLang, toggleLang };
}

export function useStringList(storageKey: string) {
  const [items, setItems] = usePersistedState<string[]>(storageKey, []);

  const has = useCallback((id: string) => items.includes(id), [items]);

  const toggle = useCallback(
    (id: string) => {
      setItems((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
    },
    [setItems],
  );

  const pushRecent = useCallback(
    (id: string, max = 16) => {
      setItems((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, max));
    },
    [setItems],
  );

  return { items, has, toggle, pushRecent };
}
