import { z } from 'zod';
import { mediaWithUrlSchema } from './media.js';

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  images: z.array(mediaWithUrlSchema).default([]),
});

export const categoryListItemSchema = categorySchema.extend({
  productCount: z.number().int().nonnegative(),
});

export const categoryListResponseSchema = z.array(categoryListItemSchema);

export const categoryListResponseJsonSchema = (() => {
  const { $schema: _draft, ...jsonSchema } = z.toJSONSchema(categoryListResponseSchema);
  return jsonSchema;
})();

const categorySlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Le slug doit être en minuscules, sans accent');

const categoryFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  slug: categorySlugSchema.optional(),
});

export const createCategorySchema = categoryFieldsSchema.extend({
  name: z.string().trim().min(1).max(120),
});

export const updateCategorySchema = categoryFieldsSchema;

export const categorySortSchema = z.enum(['name_asc', 'name_desc', 'newest', 'oldest']);

export const categoryListQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  sort: categorySortSchema.default('name_asc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryListItem = z.infer<typeof categoryListItemSchema>;
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;
export type CreateCategory = z.infer<typeof createCategorySchema>;
export type UpdateCategory = z.infer<typeof updateCategorySchema>;
export type CategorySort = z.infer<typeof categorySortSchema>;
export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>;
