'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { categoriesQueries } from '../queries/category.queries';

export function useCategories() {
  return useSuspenseQuery(categoriesQueries.list());
}
