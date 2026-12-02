import type { FastifyEnvOptions } from "@fastify/env";

export interface Env {
  NODE_ENV: "development" | "test" | "production";
  PORT: number;
  HOST: string;
  DATABASE_URL: string;
  DATABASE_URL_POOLED?: string;
  AWS_ENDPOINT_URL_S3?: string;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  AWS_REGION?: string;
  S3_BUCKET?: string;
}

export const envSchema = {
  type: "object",
  required: ["DATABASE_URL"],
  properties: {
    NODE_ENV: {
      type: "string",
      enum: ["development", "test", "production"],
      default: "development",
    },
    PORT: { type: "integer", minimum: 1, maximum: 65535, default: 3000 },
    HOST: { type: "string", default: "0.0.0.0" },
    DATABASE_URL: { type: "string", minLength: 1 },
    DATABASE_URL_POOLED: { type: "string" },
    AWS_ENDPOINT_URL_S3: { type: "string" },
    AWS_ACCESS_KEY_ID: { type: "string" },
    AWS_SECRET_ACCESS_KEY: { type: "string" },
    AWS_REGION: { type: "string" },
    S3_BUCKET: { type: "string" },
  },
} as const;

export const envOptions: FastifyEnvOptions = {
  confKey: "config",
  dotenv: true,
  schema: envSchema,
};
