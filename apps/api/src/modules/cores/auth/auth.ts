import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { openAPI } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { createDatabase } from '../database/client.js';
import * as schema from '../database/schema/index.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

const db = createDatabase(databaseUrl);

export const AUTH_BASE_PATH = '/api/auth';

export const auth = betterAuth({
  appName: 'api-fastify',
  basePath: AUTH_BASE_PATH,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  plugins: [openAPI({ disableDefaultReference: true })],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: false,
  },
  trustedOrigins: [process.env.CLIENT_ORIGIN ?? 'http://localhost:3000'],
  user: {
    additionalFields: {
      role: {
        type: ['user', 'admin'],
        required: false,
        input: false,
        returned: true,
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
