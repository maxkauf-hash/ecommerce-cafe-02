import type { FastifyReply, FastifyRequest } from "fastify";
import { catalogQuerySchema } from "@monorepo/shared";
import { getProductsCatalog } from "../services/catalog.service.js";

export async function getProductsCatalogController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const parsed = catalogQuerySchema.safeParse(request.query);

  if (!parsed.success) {
    return reply.status(400).send({
      statusCode: 400,
      error: "Bad Request",
      message: "Invalid query parameters",
      details: parsed.error.issues,
    });
  }

  const products = await getProductsCatalog(request.server, parsed.data);
  return reply.send(products);
}
