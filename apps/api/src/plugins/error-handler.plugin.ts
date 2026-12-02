import { STATUS_CODES } from "node:http";
import fp from "fastify-plugin";
import type { FastifyError, FastifyPluginAsync } from "fastify";

const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error: FastifyError, request, reply) => {
    const statusCode = error.statusCode ?? 500;

    if (statusCode >= 500) {
      request.log.error(error);
      reply.status(500).send({
        statusCode: 500,
        error: "Internal Server Error",
        message: "An unexpected error occurred",
      });
      return;
    }

    reply.status(statusCode).send({
      statusCode,
      error: STATUS_CODES[statusCode] ?? "Error",
      message: error.message,
      ...(error.validation ? { details: error.validation } : {}),
    });
  });
};

export default fp(errorHandlerPlugin, { name: "error-handler-plugin" });
