import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { categoryRoutes } from "./routes/category.routes.js";

const categoriesPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(categoryRoutes);
};

export default fp(categoriesPlugin, { name: "categories-plugin" });
