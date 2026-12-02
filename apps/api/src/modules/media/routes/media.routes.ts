import type { FastifyInstance } from 'fastify';
import {
  attachCategoryMediaController,
  attachProductMediaController,
  detachCategoryMediaController,
  detachProductMediaController,
  listCategoryMediaController,
  listProductMediaController,
} from '../controllers/media.controller.js';

const ownerParamsSchema = {
  type: 'object',
  required: ['id'],
  properties: {
    id: { type: 'string', minLength: 1, maxLength: 255 },
  },
  additionalProperties: false,
} as const;

const deleteParamsSchema = {
  type: 'object',
  required: ['id', 'mediaId'],
  properties: {
    id: { type: 'string', minLength: 1, maxLength: 255 },
    mediaId: { type: 'string', minLength: 1, maxLength: 255 },
  },
  additionalProperties: false,
} as const;

const attachBodySchema = {
  type: 'object',
  required: ['key'],
  properties: {
    key: { type: 'string', minLength: 1, maxLength: 1024 },
    alt: { type: 'string', maxLength: 500 },
    sortOrder: { type: 'integer', minimum: 0 },
  },
  additionalProperties: false,
} as const;

export async function mediaRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/products/:id/media',
    {
      schema: {
        tags: ['Media'],
        summary: 'Attach media to product',
        description: 'Associates an already uploaded storage object with a product.',
        params: ownerParamsSchema,
        body: attachBodySchema,
      },
    },
    attachProductMediaController,
  );

  fastify.get(
    '/products/:id/media',
    {
      schema: {
        tags: ['Media'],
        summary: 'List product media',
        description:
          'Returns the media associated with a product, ordered by sortOrder, with public URLs.',
        params: ownerParamsSchema,
      },
    },
    listProductMediaController,
  );

  fastify.delete(
    '/products/:id/media/:mediaId',
    {
      schema: {
        tags: ['Media'],
        summary: 'Detach product media',
        description:
          'Removes a media association from a product and deletes the storage object when it exists.',
        params: deleteParamsSchema,
      },
    },
    detachProductMediaController,
  );

  fastify.post(
    '/categories/:id/media',
    {
      schema: {
        tags: ['Media'],
        summary: 'Attach media to category',
        description: 'Associates an already uploaded storage object with a category.',
        params: ownerParamsSchema,
        body: attachBodySchema,
      },
    },
    attachCategoryMediaController,
  );

  fastify.get(
    '/categories/:id/media',
    {
      schema: {
        tags: ['Media'],
        summary: 'List category media',
        description:
          'Returns the media associated with a category, ordered by sortOrder, with public URLs.',
        params: ownerParamsSchema,
      },
    },
    listCategoryMediaController,
  );

  fastify.delete(
    '/categories/:id/media/:mediaId',
    {
      schema: {
        tags: ['Media'],
        summary: 'Detach category media',
        description:
          'Removes a media association from a category and deletes the storage object when it exists.',
        params: deleteParamsSchema,
      },
    },
    detachCategoryMediaController,
  );
}
