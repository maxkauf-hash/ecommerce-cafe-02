import fp from 'fastify-plugin';
import type { FastifyPluginAsync } from 'fastify';
import { mediaRoutes } from './routes/media.routes.js';

const mediaPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(mediaRoutes);
};

export default fp(mediaPlugin, { name: 'media-plugin' });
