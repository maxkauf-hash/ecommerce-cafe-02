import { and, eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { media } from '../../cores/database/schema/media.js';

export {
  createPresignedUpload,
  fileExists,
  getFileUrl,
  uploadFile,
} from '../../uploads/services/uploads.service.js';

export async function attachMedia(
  params: {
    key: string;
    productId?: string;
    categoryId?: string;
    alt?: string;
    mimeType?: string;
    sizeBytes?: number;
    sortOrder?: number;
  },
  fastify: FastifyInstance,
) {
  const [row] = await fastify.db
    .insert(media)
    .values({
      id: crypto.randomUUID(), // ou ton générateur d'id existant
      key: params.key,
      alt: params.alt ?? null,
      mimeType: params.mimeType ?? null,
      sizeBytes: params.sizeBytes ?? null,
      sortOrder: params.sortOrder ?? 0,
      productId: params.productId ?? null,
      categoryId: params.categoryId ?? null,
    })
    .returning();
  if (!row) {
    throw new Error('Failed to attach media');
  }
  return row;
}

export async function listMediaForProduct(productId: string, fastify: FastifyInstance) {
  return fastify.db
    .select()
    .from(media)
    .where(eq(media.productId, productId))
    .orderBy(media.sortOrder, media.createdAt);
}

export async function listMediaForCategory(categoryId: string, fastify: FastifyInstance) {
  return fastify.db
    .select()
    .from(media)
    .where(eq(media.categoryId, categoryId))
    .orderBy(media.sortOrder, media.createdAt);
}

export async function detachMedia(
  mediaId: string,
  fastify: FastifyInstance,
  owner?: { productId?: string; categoryId?: string },
) {
  const [row] = await fastify.db
    .delete(media)
    .where(
      and(
        eq(media.id, mediaId),
        owner?.productId ? eq(media.productId, owner.productId) : undefined,
        owner?.categoryId ? eq(media.categoryId, owner.categoryId) : undefined,
      ),
    )
    .returning();
  return row;
}
