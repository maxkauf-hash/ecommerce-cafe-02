import type { FastifyReply, FastifyRequest } from "fastify";
import { getCategories } from "../services/category.service.js";

export async function getCategoriesController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const categories = await getCategories(request.server);
  return reply.send(categories);
}
