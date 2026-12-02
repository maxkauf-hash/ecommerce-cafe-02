import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { Body, SignedUpload } from 'files-sdk';

const DEFAULT_FOLDER = 'uploads';
const PRESIGN_EXPIRES_IN = 300; // 5 min
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

export interface PresignUploadParams {
  filename: string;
  contentType: string;
  folder?: string | undefined;
  maxSizeBytes?: number | undefined;
}

export interface PresignUploadResult {
  key: string;
  upload: SignedUpload;
}

export interface UploadFileParams {
  filename: string;
  data: Body;
  contentType: string;
  folder?: string | undefined;
}

const fileNotFound = (key: string) =>
  Object.assign(new Error(`File not found: ${key}`), { statusCode: 404 });

export function buildStorageKey(folder: string, filename: string): string {
  const safeFolder = folder.replace(/[^\w/-]/g, '_');
  const safeFilename = filename.replace(/[^\w.-]/g, '_');
  return `${safeFolder}/${randomUUID()}-${safeFilename}`;
}

// Stratégie A — URL présignée : le client uploade directement vers Neon Storage.
export async function createPresignedUpload(
  fastify: FastifyInstance,
  params: PresignUploadParams,
): Promise<PresignUploadResult> {
  const key = buildStorageKey(params.folder ?? DEFAULT_FOLDER, params.filename);
  const upload = await fastify.files.signedUploadUrl(key, {
    expiresIn: PRESIGN_EXPIRES_IN,
    contentType: params.contentType,
    maxSize: params.maxSizeBytes ?? MAX_UPLOAD_SIZE_BYTES,
  });
  return { key, upload };
}

export async function fileExists(
  fastify: FastifyInstance,
  key: string,
): Promise<boolean> {
  return fastify.files.exists(key);
}

// Lecture : URL publique pour un bucket public_read.
export async function getFileUrl(fastify: FastifyInstance, key: string): Promise<string> {
  const exists = await fastify.files.exists(key);
  if (!exists) throw fileNotFound(key);
  return fastify.files.url(key);
}

// Stratégie B — upload via l'API : le fichier transite par le service.
export async function uploadFile(
  fastify: FastifyInstance,
  params: UploadFileParams,
): Promise<{ key: string }> {
  const key = buildStorageKey(params.folder ?? DEFAULT_FOLDER, params.filename);
  await fastify.files.upload(key, params.data, { contentType: params.contentType });
  return { key };
}

export async function deleteFile(fastify: FastifyInstance, key: string): Promise<void> {
  const exists = await fastify.files.exists(key);
  if (!exists) throw fileNotFound(key);
  await fastify.files.delete(key);
}
