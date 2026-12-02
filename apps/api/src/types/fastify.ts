import type { Env } from '../config/env.config.js';
import type { Files } from 'files-sdk';

declare module 'fastify' {
  interface FastifyInstance {
    config: Env;
    files: Files;
  }
}
