import type { CatalogQuery, CatalogResult } from '@monorepo/shared';

const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function fetchCatalog(query?: Partial<CatalogQuery>): Promise<CatalogResult> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  const res = await fetch(`${API_URL}/catalog${qs ? `?${qs}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch catalog');
  return res.json();
}
