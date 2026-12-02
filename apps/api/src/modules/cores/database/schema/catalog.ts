import { boolean, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { grindOptionEnum } from './enums.js';

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    tastingNotes: text('tasting_notes').array().notNull().default([]),
    origin: text('origin'),
    imageUrl: text('image_url'),
    isActive: boolean('is_active').notNull().default(true),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('products_category_id_idx').on(table.categoryId),
    index('products_is_active_created_at_idx').on(table.isActive, table.createdAt),
  ],
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: text('id').primaryKey(),
    sku: text('sku').notNull().unique(),
    label: text('label').notNull(), // Ex. : "250g - Grains" ou "1kg - Expresso"
    weightGrams: integer('weight_grams').notNull(),
    grind: grindOptionEnum('grind'), // Nullable pour un accessoire/matériel non moulu
    priceCents: integer('price_cents').notNull(), // Toujours en centimes
    availableStock: integer('available_stock').notNull().default(0),
    reservedStock: integer('reserved_stock').notNull().default(0),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('product_variants_product_id_idx').on(table.productId),
    index('product_variants_price_cents_idx').on(table.priceCents),
  ],
);

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;
