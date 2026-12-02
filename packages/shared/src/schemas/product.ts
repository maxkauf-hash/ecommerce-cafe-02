import { z } from 'zod';
import { categorySchema } from './categories.js';
import { mediaWithUrlSchema } from './media.js';

export const grindOptionSchema = z.enum([
  'WHOLE_BEAN', // Grains entiers
  'ESPRESSO', // Expresso
  'FILTER', // Filtre / V60 / Chemex
  'FRENCH_PRESS', // Piston / Cafetière à piston
]);

export const productVariantSchema = z.object({
  id: z.string().min(1),
  sku: z.string().min(1),
  label: z.string().min(1), // Ex. : "250g - Grains" ou "1kg - Expresso"
  weightGrams: z.number().int().positive(),
  grind: grindOptionSchema.nullable(),
  priceCents: z.number().int().nonnegative(),
  availableStock: z.number().int().nonnegative(),
  reservedStock: z.number().int().nonnegative().default(0),
});

export const productSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  tastingNotes: z.array(z.string().min(1)).default([]),
  origin: z.string().nullable(),
  images: z.array(mediaWithUrlSchema).default([]),
  isActive: z.boolean().default(true),
  category: categorySchema,
  variants: z.array(productVariantSchema).min(1),
});

const productSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Le slug doit être en minuscules, sans accent');

const productVariantFieldsSchema = z.object({
  sku: z.string().trim().min(1).max(64).optional(),
  label: z.string().trim().min(1).max(120).optional(),
  weightGrams: z.number().int().positive().optional(),
  grind: grindOptionSchema.nullable().optional(),
  priceCents: z.number().int().nonnegative().optional(),
  availableStock: z.number().int().nonnegative().optional(),
});

export const createProductVariantSchema = productVariantFieldsSchema.extend({
  sku: z.string().trim().min(1).max(64),
  label: z.string().trim().min(1).max(120),
  weightGrams: z.number().int().positive(),
  grind: grindOptionSchema.nullable().default(null),
  priceCents: z.number().int().nonnegative(),
  availableStock: z.number().int().nonnegative().default(0),
});

export const updateProductVariantSchema = productVariantFieldsSchema;

const productFieldsSchema = z.object({
  slug: productSlugSchema.optional(),
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
  tastingNotes: z.array(z.string().trim().min(1).max(80)).optional(),
  origin: z.string().trim().min(1).max(120).nullable().optional(),
  isActive: z.boolean().optional(),
  categoryId: z.string().trim().min(1).optional(),
});

export const createProductSchema = productFieldsSchema.extend({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(5000),
  tastingNotes: z.array(z.string().trim().min(1).max(80)).default([]),
  origin: z.string().trim().min(1).max(120).nullable().default(null),
  isActive: z.boolean().default(true),
  categoryId: z.string().trim().min(1),
  variants: z.array(createProductVariantSchema).min(1).max(50),
});

export const updateProductSchema = productFieldsSchema;

export const productSortSchema = z.enum([
  'newest',
  'oldest',
  'title_asc',
  'title_desc',
  'price_asc',
  'price_desc',
]);

const queryBooleanSchema = z.union([z.stringbool(), z.boolean()]);

export const productListQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  categoryId: z.string().trim().min(1).optional(),
  isActive: queryBooleanSchema.optional(),
  sort: productSortSchema.default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type GrindOption = z.infer<typeof grindOptionSchema>;
export type ProductVariant = z.infer<typeof productVariantSchema>;
export type Product = z.infer<typeof productSchema>;
export type CreateProductVariant = z.infer<typeof createProductVariantSchema>;
export type UpdateProductVariant = z.infer<typeof updateProductVariantSchema>;
export type CreateProduct = z.infer<typeof createProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;
export type ProductSort = z.infer<typeof productSortSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
