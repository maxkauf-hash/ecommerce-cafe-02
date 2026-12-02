import { categoriesQueries } from '@/modules/categories/src/queries/category.queries';
import { dehydrateQueryClient, makeQueryClient } from '@/modules/cores/lib/query-client';
import { BestSellers } from '@/modules/home/components/best-sellers/best-sellers';
import { BestSellersSkeleton } from '@/modules/home/components/best-sellers/best-sellers-skeleton';
import { Categories } from '@/modules/home/components/categories/categories';
import { CategoriesSkeleton } from '@/modules/home/components/categories/categories-skeleton';
import { Engagements } from '@/modules/home/components/engagements/engagements';
import { Hero } from '@/modules/home/components/hero/hero';
import { ProductsView } from '@/modules/products/components/products-view/products-view';
import { catalogSearchParamsToQuery } from '@/modules/products/src/queries/catalog-search-params';
import { catalogSearchParamsCache } from '@/modules/products/src/queries/catalog-search-params.server';
import { productsQueries } from '@/modules/products/src/queries/products.queries';
import { HydrationBoundary } from '@tanstack/react-query';
import { connection } from 'next/server';

import { Header } from '../header/header';
import { Suspense } from 'react';
import { Filters } from '../filters/filters';
import { ProductsViewSkeleton } from '../products-view/products-view-skeleton';

export function ProductsPage() {
  return (
    <>
      <section className="w-full bg-[#F2EAE0]">
        <Header />
      </section>
      <section className="w-full bg-[#FAF7F2]">
        <Suspense fallback={<ProductsViewSkeleton count={12} />}>
          <Filters />
          <ProductsData />
        </Suspense>
      </section>
    </>
  );
}

async function ProductsData() {
  await connection();

  const values = await catalogSearchParamsCache.parse({});
  const query = catalogSearchParamsToQuery({ ...values, pageSize: 12 });
  const queryClient = makeQueryClient();

  void queryClient.prefetchQuery(productsQueries.catalog(query));
  void queryClient.prefetchQuery(categoriesQueries.list());

  return (
    <HydrationBoundary state={dehydrateQueryClient(queryClient)}>
      <ProductsView query={query} />
    </HydrationBoundary>
  );
}
