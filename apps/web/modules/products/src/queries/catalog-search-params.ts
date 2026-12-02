import {
  createParser,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from 'nuqs/server';
import type { CatalogQuery, CatalogSort, GrindOption } from '@monorepo/shared';

const GRIND_OPTIONS = [
  'WHOLE_BEAN',
  'ESPRESSO',
  'FILTER',
  'FRENCH_PRESS',
] as const satisfies readonly GrindOption[];

const SORT_OPTIONS = [
  'featured',
  'price_asc',
  'price_desc',
  'newest',
] as const satisfies readonly CatalogSort[];

const parseAsCatalogSearch = createParser<string>({
  parse: (value) => {
    const trimmed = value.trim();
    return trimmed.length > 0 && trimmed.length <= 100 ? trimmed : null;
  },
  serialize: (value) => value.trim(),
});

const parseAsNonNegativeInteger = createParser<number>({
  parse: (value) => {
    if (value.trim() === '') return null;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
  },
  serialize: String,
});

const parseAsPositiveInteger = createParser<number>({
  parse: (value) => {
    if (value.trim() === '') return null;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
  },
  serialize: String,
});

const parseAsPageSize = createParser<number>({
  parse: (value) => {
    if (value.trim() === '') return null;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= 50 ? parsed : null;
  },
  serialize: String,
});

const parseAsCatalogBoolean = createParser<boolean>({
  parse: (value) => {
    const normalized = value.trim().toLowerCase();
    if (
      normalized === 'true' ||
      normalized === '1' ||
      normalized === 'yes' ||
      normalized === 'on'
    ) {
      return true;
    }
    if (
      normalized === 'false' ||
      normalized === '0' ||
      normalized === 'no' ||
      normalized === 'off'
    ) {
      return false;
    }
    return null;
  },
  serialize: String,
});

export const catalogSearchParams = {
  search: parseAsCatalogSearch,
  category: parseAsString,
  grind: parseAsStringLiteral(GRIND_OPTIONS),
  minPriceCents: parseAsNonNegativeInteger,
  maxPriceCents: parseAsNonNegativeInteger,
  inStockOnly: parseAsCatalogBoolean,
  sort: parseAsStringLiteral(SORT_OPTIONS).withDefault('featured'),
  page: parseAsPositiveInteger.withDefault(1),
  pageSize: parseAsPageSize.withDefault(12),
} as const;

export type CatalogSearchParams = inferParserType<typeof catalogSearchParams>;

export function catalogSearchParamsToQuery(values: CatalogSearchParams): CatalogQuery {
  const query: CatalogQuery = {
    sort: values.sort,
    page: values.page,
    pageSize: values.pageSize,
  };

  const search = values.search?.trim();
  if (search && search.length <= 100) {
    query.search = search;
  }

  const category = values.category?.trim();
  if (category) {
    query.category = category;
  }

  if (values.grind) {
    query.grind = values.grind;
  }

  if (values.minPriceCents !== null) {
    query.minPriceCents = values.minPriceCents;
  }

  if (values.maxPriceCents !== null) {
    query.maxPriceCents = values.maxPriceCents;
  }

  if (values.inStockOnly !== null) {
    query.inStockOnly = values.inStockOnly;
  }

  return query;
}
