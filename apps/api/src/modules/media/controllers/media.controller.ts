import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import {
  attachMediaForOwner,
  detachMediaForOwner,
  listMediaForOwner,
  type MediaOwner,
} from '../services/media.service.js';

const ownerParamsSchema = z.object({
  id: z.string().min(1).max(255),
});

const deleteParamsSchema = ownerParamsSchema.extend({
  mediaId: z.string().min(1).max(255),
});

const attachBodySchema = z.object({
  key: z
    .string()
    .min(1)
    .max(1024)
    .refine((key) => !key.includes('..'), 'Invalid key'),
  alt: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

function badRequest(reply: FastifyReply, error: z.ZodError) {
  return reply.status(400).send({
    statusCode: 400,
    error: 'Bad Request',
    message: 'Invalid request',
    details: error.issues,
  });
}

function notFound(reply: FastifyReply, message: string) {
  return reply.status(404).send({
    statusCode: 404,
    error: 'Not Found',
    message,
  });
}

function ownerFromParams(
  params: z.infer<typeof ownerParamsSchema>,
  ownerType: MediaOwner['type'],
): MediaOwner {
  return ownerType === 'product'
    ? { type: 'product', id: params.id }
    : { type: 'category', id: params.id };
}

async function attachMediaController(
  request: FastifyRequest,
  reply: FastifyReply,
  ownerType: MediaOwner['type'],
) {
  const params = ownerParamsSchema.safeParse(request.params);
  if (!params.success) {
    return badRequest(reply, params.error);
  }

  const body = attachBodySchema.safeParse(request.body);
  if (!body.success) {
    return badRequest(reply, body.error);
  }

  const media = await attachMediaForOwner(
    request.server,
    ownerFromParams(params.data, ownerType),
    body.data,
  );

  return reply.status(201).send(media);
}

async function listMediaController(
  request: FastifyRequest,
  reply: FastifyReply,
  ownerType: MediaOwner['type'],
) {
  const params = ownerParamsSchema.safeParse(request.params);
  if (!params.success) {
    return badRequest(reply, params.error);
  }

  const media = await listMediaForOwner(request.server, ownerFromParams(params.data, ownerType));

  return reply.send(media);
}

async function detachMediaController(
  request: FastifyRequest,
  reply: FastifyReply,
  ownerType: MediaOwner['type'],
) {
  const params = deleteParamsSchema.safeParse(request.params);
  if (!params.success) {
    return badRequest(reply, params.error);
  }

  const deleted = await detachMediaForOwner(
    request.server,
    ownerFromParams(params.data, ownerType),
    params.data.mediaId,
  );

  if (!deleted) {
    return notFound(reply, 'Media not found');
  }

  return reply.status(204).send();
}

export async function attachProductMediaController(request: FastifyRequest, reply: FastifyReply) {
  return attachMediaController(request, reply, 'product');
}

export async function listProductMediaController(request: FastifyRequest, reply: FastifyReply) {
  return listMediaController(request, reply, 'product');
}

export async function detachProductMediaController(request: FastifyRequest, reply: FastifyReply) {
  return detachMediaController(request, reply, 'product');
}

export async function attachCategoryMediaController(request: FastifyRequest, reply: FastifyReply) {
  return attachMediaController(request, reply, 'category');
}

export async function listCategoryMediaController(request: FastifyRequest, reply: FastifyReply) {
  return listMediaController(request, reply, 'category');
}

export async function detachCategoryMediaController(request: FastifyRequest, reply: FastifyReply) {
  return detachMediaController(request, reply, 'category');
}
