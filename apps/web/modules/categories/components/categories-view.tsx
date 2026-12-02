'use client';

import { useQueryState, parseAsString } from 'nuqs';
import { useCategories } from '../src/hooks/use-categories';
import Link from 'next/link';

export function CategoriesView() {
  const { data: categories } = useCategories();

  return (
    <ul>
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={`/products?category=${c.slug}`}>
            {c.name} ({c.productCount})
          </Link>
        </li>
      ))}
    </ul>
  );
}
