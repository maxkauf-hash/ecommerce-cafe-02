import { Grid } from '@/modules/cores/components/ui/grid';
import { Skeleton } from '@/modules/cores/components/ui/skeleton';
import styles from './best-sellers.module.css';

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl bg-white border border-neutral-200 p-0">
      <div className="bg-[#b8824d] h-59.5 relative w-full">
        <Skeleton className="absolute top-5 left-5 h-7 w-12 rounded-full" />
      </div>
      <div className="flex flex-col gap-4 p-6 pb-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="grid grid-cols-2 gap-3 p-6 pt-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
      </div>
    </div>
  );
}

export function BestSellersSkeleton() {
  return (
    <section className={styles.bestSellers} aria-busy="true">
      <header>
        <section className="flex flex-col gap-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-6 w-96 max-w-full" />
        </section>
        <section className="flex items-end">
          <Skeleton className="h-5 w-40" />
        </section>
      </header>
      <Grid columns={3} scrollOnMobile={true}>
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </Grid>
    </section>
  );
}
