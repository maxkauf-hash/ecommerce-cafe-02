import fp from "fastify-plugin";
import multipart from "@fastify/multipart";
import type { FastifyPluginAsync } from "fastify";
import { uploadsRoutes } from "./routes/uploads.routes.js";

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo

const uploadsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(multipart, {
    limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
  });
  await fastify.register(uploadsRoutes);
};

export default fp(uploadsPlugin, { name: "uploads-plugin" });
