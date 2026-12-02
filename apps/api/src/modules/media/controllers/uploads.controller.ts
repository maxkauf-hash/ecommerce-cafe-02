import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import {
  createPresignedUpload,
  fileExists,
  getFileUrl,
  uploadFile,
} from "../services/uploads.service.js";

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

const presignBodySchema = z.object({
  filename: z.string().min(1).max(255),
  contentType: z
    .string()
    .min(1)
    .max(127)
    .regex(/^[\w.+-]+\/[\w.+-]+$/, "Invalid content type"),
  folder: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[\w/-]+$/, "Invalid folder")
    .optional(),
  maxSizeBytes: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_SIZE_BYTES)
    .optional(),
});

const keySchema = z
  .string()
  .min(1)
  .max(1024)
  .refine((key) => !key.includes(".."), "Invalid key");

const urlQuerySchema = z.object({ key: keySchema });
const completeBodySchema = z.object({ key: keySchema });
const uploadQuerySchema = z.object({
  folder: presignBodySchema.shape.folder,
});

function badRequest(reply: FastifyReply, error: z.ZodError) {
  return reply.status(400).send({
    statusCode: 400,
    error: "Bad Request",
    message: "Invalid request",
    details: error.issues,
  });
}

export async function presignUploadController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const parsed = presignBodySchema.safeParse(request.body);

  if (!parsed.success) {
    return badRequest(reply, parsed.error);
  }

  const result = await createPresignedUpload(request.server, parsed.data);
  return reply.send(result);
}

export async function getUploadUrlController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const parsed = urlQuerySchema.safeParse(request.query);

  if (!parsed.success) {
    return badRequest(reply, parsed.error);
  }

  const url = await getFileUrl(request.server, parsed.data.key);
  return reply.send({ url });
}

export async function completeUploadController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const parsed = completeBodySchema.safeParse(request.body);

  if (!parsed.success) {
    return badRequest(reply, parsed.error);
  }

  const exists = await fileExists(request.server, parsed.data.key);
  return reply.send({ key: parsed.data.key, exists });
}

export async function uploadFileController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const part = await request.file();
  if (!part) {
    return reply.status(400).send({
      statusCode: 400,
      error: "Bad Request",
      message: "No file provided",
    });
  }

  const parsed = uploadQuerySchema.safeParse(request.query);
  if (!parsed.success) {
    return badRequest(reply, parsed.error);
  }

  const buffer = await part.toBuffer();
  const result = await uploadFile(request.server, {
    filename: part.filename,
    data: buffer,
    contentType: part.mimetype,
    folder: parsed.data.folder,
  });
  return reply.send(result);
}
