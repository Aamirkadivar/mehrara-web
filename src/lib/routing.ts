import { createContext, useContext } from 'react';

export type HostSite = 'balet' | 'contem' | 'hub';

export function detectHostSite(hostname: string = window.location.hostname): HostSite {
  const host = hostname.toLowerCase();
  if (host.startsWith('balet.')) return 'balet';
  if (host.startsWith('contem.')) return 'contem';
  return 'hub';
}

export const BasePathContext = createContext<string>('');

export function useBasePath(): string {
  return useContext(BasePathContext);
}

export function useAppHref() {
  const base = useBasePath();
  return (path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (!base) return clean;
    return clean === '/' ? base : `${base}${clean}`;
  };
}
