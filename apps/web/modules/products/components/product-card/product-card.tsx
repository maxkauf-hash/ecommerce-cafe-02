import Image from 'next/image';
import type { Product } from '@monorepo/shared';
import { Typography } from '@/modules/cores/components/ui/typography/typography';
import { Rating } from '@/modules/cores/components/rating/rating';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className=" rounded-3xl bg-white ">
      <header className="bg-accent rounded-t-3xl flex flex-col items-start p-6">
        <div className="relative h-47.5 w-87">
          <Image
            src={product.images?.[0]?.url || '/placeholder.svg'}
            alt={product.images?.[0]?.alt || product.title}
            fill
            className="object-contain"
            sizes="100vw"
          />
        </div>
      </header>
      <main className="flex flex-col items-start self-stretch gap-(--space-md,16px) p-[24px_var(--space-lg,24px)_var(--space-lg,24px)_24px]">
        <Typography variant="h3" as="h3" color="textPrimary">
          {product.title}
        </Typography>
        <Typography variant="bodyCaption" color="muted">
          {product.description}
        </Typography>
        <Typography variant="bodyCaption" color="muted">
          Intensité: <Rating value={1} />
        </Typography>
        <Typography variant="bodyCaption" color="muted">
          Gourmandise: <Rating value={3} />
        </Typography>
      </main>
    </article>
  );
}
