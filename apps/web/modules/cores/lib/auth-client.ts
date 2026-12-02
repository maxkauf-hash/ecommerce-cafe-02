import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';

/**
 * Client Better Auth côté navigateur, pointant vers l'API Fastify.
 * Le schéma `additionalFields` doit refléter `user.additionalFields`
 * de `apps/api/src/modules/cores/auth/auth.ts`.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? 'http://localhost:3001',
  fetchOptions: {
    credentials: 'include',
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ['user', 'admin'],
          required: false,
          input: false,
          returned: true,
        },
      },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut, getSession } = authClient;
