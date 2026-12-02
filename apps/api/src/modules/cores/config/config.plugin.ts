import fastifyEnv from "@fastify/env";
import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { envOptions } from "../../../config/env.config.js";

const configPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyEnv, envOptions);
};

export default fp(configPlugin, { name: "config-plugin" });
