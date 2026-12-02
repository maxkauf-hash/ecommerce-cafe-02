import { Suspense } from 'react';

import { Section } from '@/modules/cores/components/ui/section/section';
import { HydrationBoundary } from '@tanstack/react-query';
import { Hero } from '../hero/hero';
import { connection } from 'next/server';
import { dehydrateQueryClient, makeQueryClient } from '@/modules/cores/lib/query-client';
import { categoriesQueries } from '@/modules/categories/src/queries/category.queries';
import { BestSellers } from '../best-sellers/best-sellers';
import { BestSellersSkeleton } from '../best-sellers/best-sellers-skeleton';
import { Categories } from '../categories/categories';
import { CategoriesSkeleton } from '../categories/categories-skeleton';
import { Engagements } from '../engagements/engagements';
import { Newsletter } from '../newsletter/newsletter';
import { Testimonials } from '../testimonials/testimonials';

export async function HomePage() {
  return (
    <>
      <Section variant="page">
        <Hero />
      </Section>
      <Section variant="card">
        <Suspense fallback={<BestSellersSkeleton />}>
          <BestSellers />
        </Suspense>
      </Section>
      <Section variant="page">
        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoriesSection />
        </Suspense>
      </Section>
      <Section variant="card">
        <Engagements />
      </Section>
      <Section variant="page">
        <Testimonials />
      </Section>
      <Section variant="page">
        <Newsletter />
      </Section>
    </>
  );
}

async function CategoriesSection() {
  await connection();

  const queryClient = makeQueryClient();

  await queryClient.prefetchQuery(categoriesQueries.list());

  return (
    <HydrationBoundary state={dehydrateQueryClient(queryClient)}>
      <Categories />
    </HydrationBoundary>
  );
}
