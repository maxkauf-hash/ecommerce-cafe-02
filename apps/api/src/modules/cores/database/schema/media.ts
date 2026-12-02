import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { categories, products } from './catalog.js';
import { timestamps } from './_shared.js';

export const media = pgTable(
  'media',
  {
    id: text('id').primaryKey(),
    key: text('key').notNull().unique(),
    alt: text('alt'),
    mimeType: text('mime_type'),
    sizeBytes: integer('size_bytes'),
    sortOrder: integer('sort_order').notNull().default(0),
    productId: text('product_id').references(() => products.id, {
      onDelete: 'cascade',
    }),
    categoryId: text('category_id').references(() => categories.id, {
      onDelete: 'cascade',
    }),
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  },
  (table) => [
    check('media_owner_check', sql`(${table.productId} IS NULL) <> (${table.categoryId} IS NULL)`),
    index('media_product_id_idx').on(table.productId),
    index('media_category_id_idx').on(table.categoryId),
  ],
);

export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
