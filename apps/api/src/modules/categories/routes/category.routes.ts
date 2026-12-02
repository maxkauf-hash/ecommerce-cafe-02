import type { FastifyInstance } from "fastify";
import { categoryListResponseJsonSchema } from "@monorepo/shared";
import { getCategoriesController } from "../controllers/category.controller.js";

export async function categoryRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/categories",
    {
      schema: {
        tags: ["Categories"],
        summary: "List categories",
        description: "Returns all categories with their images and active product count.",
        response: {
          200: {
            description: "List of categories",
            ...categoryListResponseJsonSchema,
          },
        },
      },
    },
    getCategoriesController,
  );
}
