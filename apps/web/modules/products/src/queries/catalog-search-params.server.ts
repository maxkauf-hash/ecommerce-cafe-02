import { createSearchParamsCache } from 'nuqs/server';
import { catalogSearchParams } from './catalog-search-params';

export const catalogSearchParamsCache = createSearchParamsCache(catalogSearchParams);
