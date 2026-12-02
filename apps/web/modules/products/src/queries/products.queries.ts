import { queryOptions } from '@tanstack/react-query';
import type { CatalogQuery, CatalogResult } from '@monorepo/shared';
import { fetchCatalog } from '../services/products.service';

export const productsKeys = {
  all: ['products'] as const,
  catalog: (query?: Partial<CatalogQuery>) =>
    [...productsKeys.all, 'catalog', query ?? {}] as const,
};

export const productsQueries = {
  catalog: (query?: Partial<CatalogQuery>) =>
    queryOptions<CatalogResult>({
      queryKey: productsKeys.catalog(query),
      queryFn: () => fetchCatalog(query),
      staleTime: 30_000,
    }),
};
