import { Skeleton } from '@/modules/cores/components/ui/skeleton';
import styles from './products-view.module.css';

function ProductCardSkeleton() {
  return (
    <article className="rounded-3xl bg-white overflow-hidden">
      <header className="bg-accent rounded-t-3xl flex flex-col items-start p-6">
        <Skeleton className="h-47.5 w-87" />
      </header>
      <main className="flex flex-col items-start self-stretch gap-4 p-6">
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
      </main>
    </article>
  );
}

export function ProductsViewSkeleton({ count = 6 }: { count?: number }) {
  return (
    <section className={styles.productsGrid} aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </section>
  );
}
