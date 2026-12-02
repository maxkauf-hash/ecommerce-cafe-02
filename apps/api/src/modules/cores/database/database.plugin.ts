import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { createDatabase, type Database } from "./client.js";
import { runMigrations } from "./migrate.js";

declare module "fastify" {
  interface FastifyInstance {
    db: Database;
  }
}

const databasePlugin: FastifyPluginAsync = async (fastify) => {
  const { DATABASE_URL } = fastify.config;

  const db = createDatabase(DATABASE_URL);
  await runMigrations(db);
  fastify.decorate("db", db);

  fastify.addHook("onClose", async () => {
    await db.$client.end();
  });
};

export default fp(databasePlugin, { name: "database-plugin" });
