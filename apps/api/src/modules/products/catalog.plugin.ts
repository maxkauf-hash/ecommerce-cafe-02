import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";

const catalogPlugin: FastifyPluginAsync = async () => {};

export default fp(catalogPlugin, { name: "catalog-plugin" });
