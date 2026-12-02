import type { FastifyInstance } from 'fastify';
import { categories, media, products } from '../../cores/database/schema/index.js';
import { and, asc, count, eq, inArray } from 'drizzle-orm';
import type { CategoryListResponse } from '@monorepo/shared';

const serializeMedia = async <T extends { key: string; createdAt: Date; updatedAt: Date }>(
  fastify: FastifyInstance,
  item: T,
) => ({
  ...item,
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
  url: await fastify.files.url(item.key),
});

export async function getCategories(fastify: FastifyInstance): Promise<CategoryListResponse> {
  const rows = await fastify.db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      productCount: count(products.id),
    })
    .from(categories)
    .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.isActive, true)))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));

  const categoryIds = rows.map((row) => row.id);
  const mediaRows = categoryIds.length
    ? await fastify.db
        .select()
        .from(media)
        .where(inArray(media.categoryId, categoryIds))
        .orderBy(media.sortOrder, media.createdAt)
    : [];

  const imagesByCategory = new Map<string, typeof mediaRows>();
  for (const item of mediaRows) {
    if (!item.categoryId) continue;
    const list = imagesByCategory.get(item.categoryId) ?? [];
    list.push(item);
    imagesByCategory.set(item.categoryId, list);
  }

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      images: await Promise.all(
        (imagesByCategory.get(row.id) ?? []).map((item) => serializeMedia(fastify, item)),
      ),
    })),
  );
}

export async function createCategory(fastify: FastifyInstance, name: string, slug: string) {}
