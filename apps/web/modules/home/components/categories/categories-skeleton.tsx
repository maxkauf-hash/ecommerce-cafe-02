import { Skeleton } from '@/modules/cores/components/ui/skeleton';

function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col gap-2 items-start justify-between h-45 p-6 rounded-3xl bg-caramel">
      <Skeleton className="w-7 h-7 shrink-0 aspect-square rounded-full bg-white/20" />
      <div className="flex flex-col gap-1">
        <Skeleton className="h-5 w-32 bg-white/30" />
        <Skeleton className="h-4 w-24 bg-white/20" />
      </div>
    </div>
  );
}

export function CategoriesSkeleton() {
  return (
    <section aria-busy="true">
      <div className="flex flex-col gap-12">
        <header className="flex flex-col gap-2">
          <Skeleton className="h-9 w-96 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </header>
        <main className="grid grid-cols-3 gap-4">
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
        </main>
      </div>
    </section>
  );
}
