import { queryOptions } from '@tanstack/react-query';
import { fetchCategories } from '../services/category.service';

export const categoriesKeys = {
  all: ['categories'] as const,
};

export const categoriesQueries = {
  list: () =>
    queryOptions({
      queryKey: categoriesKeys.all,
      queryFn: fetchCategories,
      staleTime: 60_000,
    }),
};
