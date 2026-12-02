import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { catalogRoutes } from "./routes/catalog.routes.js";

const catalogPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(catalogRoutes);
};

export default fp(catalogPlugin, { name: "catalog-plugin" });
