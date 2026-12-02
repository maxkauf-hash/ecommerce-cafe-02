import type { FastifyInstance } from 'fastify';
import { getProductsCatalogController } from '../controllers/catalog.controller.js';

const GRIND_OPTIONS = ['WHOLE_BEAN', 'ESPRESSO', 'FILTER', 'FRENCH_PRESS'] as const;
const SORT_OPTIONS = ['featured', 'price_asc', 'price_desc', 'newest'] as const;
const BOOLEAN_OPTIONS = ['true', 'false', '1', '0'] as const;

const categorySchema = {
  type: 'object',
  required: ['id', 'name', 'slug'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    slug: { type: 'string' },
  },
  additionalProperties: true,
} as const;

const variantSchema = {
  type: 'object',
  required: [
    'id',
    'sku',
    'label',
    'weightGrams',
    'grind',
    'priceCents',
    'availableStock',
    'reservedStock',
    'productId',
  ],
  properties: {
    id: { type: 'string' },
    sku: { type: 'string' },
    label: { type: 'string' },
    weightGrams: { type: 'integer' },
    grind: { type: ['string', 'null'], enum: [...GRIND_OPTIONS, null] },
    priceCents: { type: 'integer' },
    availableStock: { type: 'integer' },
    reservedStock: { type: 'integer' },
    productId: { type: 'string' },
  },
  additionalProperties: true,
} as const;

const productSchema = {
  type: 'object',
  required: [
    'id',
    'slug',
    'title',
    'description',
    'tastingNotes',
    'isActive',
    'categoryId',
    'category',
    'variants',
  ],
  properties: {
    id: { type: 'string' },
    slug: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    tastingNotes: { type: 'array', items: { type: 'string' } },
    origin: { type: ['string', 'null'] },
    imageUrl: { type: ['string', 'null'] },
    isActive: { type: 'boolean' },
    categoryId: { type: 'string' },
    category: categorySchema,
    variants: { type: 'array', items: variantSchema },
  },
  additionalProperties: true,
} as const;

export async function catalogRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/catalog',
    {
      schema: {
        tags: ['Catalog'],
        summary: 'List products',
        description:
          'Returns active products with their category and variants. Results can be filtered by search, category slug, grind option, price range and stock, and sorted.',
        querystring: {
          type: 'object',
          properties: {
            search: {
              type: 'string',
              maxLength: 100,
              description: 'Full-text search on title, description and origin',
            },
            category: {
              type: 'string',
              description: 'Category slug used to filter products',
            },
            grind: {
              type: 'string',
              enum: [...GRIND_OPTIONS],
              description: 'Filter products having a variant with this grind option',
            },
            minPriceCents: {
              type: 'integer',
              minimum: 0,
              description: 'Minimum variant price in cents',
            },
            maxPriceCents: {
              type: 'integer',
              minimum: 0,
              description: 'Maximum variant price in cents',
            },
            inStockOnly: {
              type: 'string',
              enum: [...BOOLEAN_OPTIONS],
              description: 'Only return products with at least one variant in stock',
            },
            sort: {
              type: 'string',
              enum: [...SORT_OPTIONS],
              default: 'featured',
              description: 'Sort order',
            },
            page: {
              type: 'integer',
              minimum: 1,
              default: 1,
              description: 'Page number',
            },
            pageSize: {
              type: 'integer',
              minimum: 1,
              maximum: 50,
              default: 12,
              description: 'Number of products per page',
            },
          },
          additionalProperties: false,
        },
        response: {
          200: {
            description: 'Paginated list of products',
            type: 'object',
            required: [
              'items',
              'totalItems',
              'page',
              'pageSize',
              'totalPages',
              'hasNextPage',
              'hasPreviousPage',
            ],
            properties: {
              items: { type: 'array', items: productSchema },
              totalItems: { type: 'integer' },
              page: { type: 'integer' },
              pageSize: { type: 'integer' },
              totalPages: { type: 'integer' },
              hasNextPage: { type: 'boolean' },
              hasPreviousPage: { type: 'boolean' },
            },
            additionalProperties: false,
          },
        },
      },
    },
    getProductsCatalogController,
  );
}
