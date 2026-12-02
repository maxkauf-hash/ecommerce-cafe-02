import fastifyCors from "@fastify/cors";
import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyCors, {
    origin: true,
    credentials: true,
  });
};

export default fp(corsPlugin, { name: "cors-plugin" });
