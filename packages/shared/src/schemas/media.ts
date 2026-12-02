import { z } from 'zod';

export const mediaSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1).max(1024),
  alt: z.string().max(500).nullable(),
  mimeType: z.string().max(255).nullable(),
  sizeBytes: z.number().int().nonnegative().nullable(),
  sortOrder: z.number().int().nonnegative(),
  productId: z.string().min(1).nullable(),
  categoryId: z.string().min(1).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const mediaWithUrlSchema = mediaSchema.extend({
  url: z.string().min(1),
});

export const attachMediaSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(1024)
    .refine((key) => !key.includes('..'), 'Invalid key'),
  alt: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type Media = z.infer<typeof mediaSchema>;
export type MediaWithUrl = z.infer<typeof mediaWithUrlSchema>;
export type AttachMedia = z.infer<typeof attachMediaSchema>;
