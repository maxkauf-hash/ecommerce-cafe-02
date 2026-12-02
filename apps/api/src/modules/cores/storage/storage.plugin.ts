import fp from 'fastify-plugin';
import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

export const storagePlugin = fp(async (fastify) => {
  const bucket = fastify.config.S3_BUCKET ?? 'uploads';
  const endpoint = fastify.config.AWS_ENDPOINT_URL_S3 ?? process.env.AWS_ENDPOINT_URL_S3;
  const publicBaseUrl = endpoint ? `${endpoint.replace(/\/+$/, '')}/${bucket}` : undefined;

  const files = new Files({
    adapter: neon({
      bucket,
      ...(publicBaseUrl ? { publicBaseUrl } : {}),
    }),
  });
  fastify.decorate('files', files);
});
