'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import type { CatalogQuery } from '@monorepo/shared';
import { productsQueries } from '../queries/products.queries';

export function useCatalog(query?: Partial<CatalogQuery>) {
  return useSuspenseQuery(productsQueries.catalog(query));
}
