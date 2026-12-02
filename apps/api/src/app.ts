import Fastify, { type FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';

import authPlugin from './modules/cores/auth/auth.plugin.js';
import catalogPlugin from './modules/catalog/catalog.plugin.js';
import categoriesPlugin from './modules/categories/categories.plugin.js';
import configPlugin from './modules/cores/config/config.plugin.js';
import corsPlugin from './modules/cores/cors/cors.plugin.js';
import dashboardPlugin from './modules/dashboard/dashboard.plugin.js';
import databasePlugin from './modules/cores/database/database.plugin.js';
import mediaPlugin from './modules/media/media.plugin.js';
import errorHandlerPlugin from './plugins/error-handler.plugin.js';
import notFoundPlugin from './plugins/not-found.plugin.js';
import swaggerPlugin from './plugins/swagger.plugin.js';
import uploadsPlugin from './modules/uploads/uploads.plugin.js';
import './types/fastify.js';
import { storagePlugin } from './modules/cores/storage/storage.plugin.js';

export const buildApp = async (): Promise<FastifyInstance> => {
  const app = Fastify({ logger: true });

  await app.register(configPlugin);
  await app.register(databasePlugin);
  await app.register(storagePlugin);
  await app.register(authPlugin);
  await app.register(corsPlugin);
  await app.register(helmet);
  await app.register(errorHandlerPlugin);
  await app.register(notFoundPlugin);
  await app.register(swaggerPlugin);
  await app.register(catalogPlugin);
  await app.register(categoriesPlugin);
  await app.register(mediaPlugin);
  await app.register(dashboardPlugin);
  await app.register(uploadsPlugin);

  app.get(
    '/health',
    {
      schema: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Returns the API health status.',
        response: {
          200: {
            type: 'object',
            required: ['status'],
            properties: {
              status: { type: 'string', enum: ['ok'] },
            },
          },
        },
      },
    },
    async () => ({ status: 'ok' }),
  );

  return app;
};
