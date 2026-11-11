'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * Lê e altera a query string da página atual (ex.: `?sort=&status=`), sem scroll e sem nova entrada no histórico.
 * Usa `useSearchParams()`: o componente tem de estar dentro de `<Suspense>`.
 */
export function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** `null` remove o parâmetro. */
  const update = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return { searchParams, update };
}
