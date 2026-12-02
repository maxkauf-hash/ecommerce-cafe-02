import { Grid } from '@/modules/cores/components/ui/grid';
import { ProductsView } from '@/modules/products/components/products-view/products-view';
import { CatalogQuery } from '@monorepo/shared';
import Link from 'next/link';
import styles from './best-sellers.module.css';
import { Typography } from '@/modules/cores/components/ui/typography/typography';
import { Suspense } from 'react';
import { productsQueries } from '@/modules/products/src/queries/products.queries';
import { connection } from 'next/server';
import { dehydrateQueryClient, makeQueryClient } from '@/modules/cores/lib/query-client';
import { catalogSearchParamsCache } from '@/modules/products/src/queries/catalog-search-params.server';
import { catalogSearchParamsToQuery } from '@/modules/products/src/queries/catalog-search-params';
import { HydrationBoundary } from '@tanstack/react-query';

export async function BestSellers() {
  await connection();

  const queryClient = makeQueryClient();
  const values = await catalogSearchParamsCache.parse({});
  const query = catalogSearchParamsToQuery({ ...values, pageSize: 3 });

  await queryClient.prefetchQuery(productsQueries.catalog(query));

  return (
    <HydrationBoundary state={dehydrateQueryClient(queryClient)}>
      <section className={styles.bestSellers}>
        <header>
          <section>
            <Typography variant="h2" as="h2" color="textPrimary">
              Nos incontournables
            </Typography>
            <Typography variant="bodyBase" color="muted">
              Les cafés préférés de nos amateurs, fraîchement torréfiés chaque semaine.
            </Typography>
          </section>
          <section className="flex items-end">
            <Typography as={Link} href="/products" variant="bodyBase" color="textPrimary">
              Voir tout le catalogue
            </Typography>
          </section>
        </header>
        <ProductsView query={query} />
      </section>
    </HydrationBoundary>
  );
}
