import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { categories, products, type Media } from '../../cores/database/schema/index.js';
import {
  attachMedia,
  detachMedia,
  fileExists,
  getFileUrl,
  listMediaForCategory,
  listMediaForProduct,
} from './uploads.service.js';

export type MediaOwner = { type: 'product'; id: string } | { type: 'category'; id: string };

export interface AttachMediaInput {
  key: string;
  alt?: string | undefined;
  sortOrder?: number | undefined;
}

export interface MediaWithUrl extends Media {
  url: string;
}

const httpError = (statusCode: number, message: string) =>
  Object.assign(new Error(message), { statusCode });

async function ownerExists(fastify: FastifyInstance, owner: MediaOwner): Promise<boolean> {
  const row =
    owner.type === 'product'
      ? await fastify.db.query.products.findFirst({
          where: eq(products.id, owner.id),
          columns: { id: true },
        })
      : await fastify.db.query.categories.findFirst({
          where: eq(categories.id, owner.id),
          columns: { id: true },
        });

  return row !== undefined;
}

async function assertOwnerExists(fastify: FastifyInstance, owner: MediaOwner): Promise<void> {
  if (!(await ownerExists(fastify, owner))) {
    throw httpError(404, `${owner.type} not found`);
  }
}

export async function attachMediaForOwner(
  fastify: FastifyInstance,
  owner: MediaOwner,
  input: AttachMediaInput,
): Promise<Media> {
  await assertOwnerExists(fastify, owner);

  const exists = await fileExists(fastify, input.key);
  if (!exists) {
    throw httpError(400, 'Uploaded file not found');
  }

  return attachMedia(
    {
      key: input.key,
      ...(input.alt !== undefined ? { alt: input.alt } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(owner.type === 'product' ? { productId: owner.id } : { categoryId: owner.id }),
    },
    fastify,
  );
}

export async function listMediaForOwner(
  fastify: FastifyInstance,
  owner: MediaOwner,
): Promise<MediaWithUrl[]> {
  await assertOwnerExists(fastify, owner);

  const rows =
    owner.type === 'product'
      ? await listMediaForProduct(owner.id, fastify)
      : await listMediaForCategory(owner.id, fastify);

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      url: await getFileUrl(fastify, row.key),
    })),
  );
}

export async function detachMediaForOwner(
  fastify: FastifyInstance,
  owner: MediaOwner,
  mediaId: string,
): Promise<Media | null> {
  const deleted = await detachMedia(
    mediaId,
    fastify,
    owner.type === 'product' ? { productId: owner.id } : { categoryId: owner.id },
  );

  if (!deleted) {
    return null;
  }

  if (await fileExists(fastify, deleted.key)) {
    await fastify.files.delete(deleted.key);
  }

  return deleted;
}
