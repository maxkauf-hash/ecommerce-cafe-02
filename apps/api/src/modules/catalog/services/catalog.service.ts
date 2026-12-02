import type { FastifyInstance } from 'fastify';
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { categories, productVariants, products } from '../../cores/database/schema/index.js';
import type { CatalogQuery, CatalogResult, Product } from '@monorepo/shared';

const serializeMedia = async <T extends { key: string; createdAt: Date; updatedAt: Date }>(
  fastify: FastifyInstance,
  media: T,
) => ({
  ...media,
  createdAt: media.createdAt.toISOString(),
  updatedAt: media.updatedAt.toISOString(),
  url: await fastify.files.url(media.key),
});

const minVariantPrice = sql<number>`(
  select min(${productVariants.priceCents})
  from ${productVariants}
  where ${productVariants.productId} = ${products.id}
)`;

export async function getProductsCatalog(
  fastify: FastifyInstance,
  filter: CatalogQuery,
): Promise<CatalogResult> {
  const {
    search,
    category,
    grind,
    minPriceCents,
    maxPriceCents,
    inStockOnly,
    sort,
    page,
    pageSize,
  } = filter;

  const conditions: SQL[] = [eq(products.isActive, true)];

  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        ilike(products.title, pattern),
        ilike(products.description, pattern),
        ilike(products.origin, pattern),
      ) as SQL,
    );
  }

  if (category) {
    const categoryRow = await fastify.db.query.categories.findFirst({
      where: eq(categories.slug, category),
      columns: { id: true },
    });
    conditions.push(categoryRow ? eq(products.categoryId, categoryRow.id) : sql`false`);
  }

  const variantConditions: SQL[] = [];
  if (grind) variantConditions.push(eq(productVariants.grind, grind));
  if (minPriceCents !== undefined)
    variantConditions.push(gte(productVariants.priceCents, minPriceCents));
  if (maxPriceCents !== undefined)
    variantConditions.push(lte(productVariants.priceCents, maxPriceCents));
  if (inStockOnly)
    variantConditions.push(
      gt(sql`${productVariants.availableStock} - ${productVariants.reservedStock}`, 0),
    );

  if (variantConditions.length > 0) {
    conditions.push(
      inArray(
        products.id,
        fastify.db
          .selectDistinct({ productId: productVariants.productId })
          .from(productVariants)
          .where(and(...variantConditions)),
      ),
    );
  }

  const orderBy =
    sort === 'price_asc'
      ? [asc(minVariantPrice), asc(products.id)]
      : sort === 'price_desc'
        ? [desc(minVariantPrice), asc(products.id)]
        : [desc(products.createdAt), asc(products.id)];

  const [rows, countRows] = await Promise.all([
    fastify.db.query.products.findMany({
      with: { category: { with: { images: true } }, variants: true, images: true },
      where: and(...conditions),
      orderBy,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    }),
    fastify.db
      .select({ count: count() })
      .from(products)
      .where(and(...conditions)),
  ]);

  const totalItems = countRows[0]?.count ?? 0;
  const totalPages = Math.ceil(totalItems / pageSize);

  const items: Product[] = await Promise.all(
    rows.map(async (row) => ({
      ...row,
      images: await Promise.all(row.images.map((item) => serializeMedia(fastify, item))),
      category: {
        ...row.category,
        images: await Promise.all(
          row.category.images.map((item) => serializeMedia(fastify, item)),
        ),
      },
    })),
  );

  return {
    items,
    totalItems,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
