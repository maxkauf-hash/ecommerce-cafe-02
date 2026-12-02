'use client';

import type { CatalogQuery } from '@monorepo/shared';
import { useCatalog } from '../../src/hooks/use-products';
import styles from './products-view.module.css';
import { ProductCard } from '../product-card/product-card';

export function ProductsView({ query }: { query?: Partial<CatalogQuery> }) {
  const { data } = useCatalog(query);

  return (
    <section className={styles.productsGrid}>
      {data?.items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
