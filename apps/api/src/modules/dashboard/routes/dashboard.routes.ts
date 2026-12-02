import type { FastifyInstance } from "fastify";
import type { DashboardController } from "../controllers/dashboard.controller.js";

interface DashboardRoutesOptions {
  controller: DashboardController;
}

const revenueSchema = {
  type: "object",
  required: ["totalCents", "totalEur"],
  properties: {
    totalCents: { type: "string" },
    totalEur: { type: "number" },
  },
  additionalProperties: false,
} as const;

const ordersSchema = {
  type: "object",
  required: ["total"],
  properties: {
    total: { type: "number" },
  },
  additionalProperties: false,
} as const;

const averageOrderValueSchema = {
  type: "object",
  required: ["avgCents", "avgEur"],
  properties: {
    avgCents: { type: "number" },
    avgEur: { type: "number" },
  },
  additionalProperties: false,
} as const;

const isoDateSchema = {
  anyOf: [
    { type: "string", format: "date" },
    { type: "string", format: "iso-date-time" },
  ],
} as const;

const dashboardQuerystringSchema = {
  type: "object",
  properties: {
    startDate: {
      ...isoDateSchema,
      description: "Start date (YYYY-MM-DD or ISO 8601 datetime)",
    },
    endDate: {
      ...isoDateSchema,
      description: "End date (YYYY-MM-DD inclusive or ISO 8601 datetime)",
    },
  },
  additionalProperties: false,
} as const;

export async function dashboardRoutes(
  fastify: FastifyInstance,
  opts: DashboardRoutesOptions,
) {
  const { controller } = opts;

  fastify.get(
    "/dashboard/revenue",
    {
      schema: {
        tags: ["Dashboard"],
        summary: "Total revenue",
        description:
          "Returns the total revenue from paid and fulfilled orders.",
        querystring: dashboardQuerystringSchema,
        response: {
          200: {
            description: "Total revenue",
            ...revenueSchema,
          },
        },
      },
    },
    controller.getRevenue,
  );

  fastify.get(
    "/dashboard/orders",
    {
      schema: {
        tags: ["Dashboard"],
        summary: "Total orders",
        description:
          "Returns the total revenue from paid and fulfilled orders.",
        querystring: dashboardQuerystringSchema,
        response: {
          200: {
            description: "Total revenue",
            ...ordersSchema,
          },
        },
      },
    },
    controller.getOrders,
  );

  fastify.get(
    "/dashboard/average-order-value",
    {
      schema: {
        tags: ["Dashboard"],
        summary: "Average order value",
        description:
          "Returns the total revenue from paid and fulfilled orders.",
        querystring: dashboardQuerystringSchema,
        response: {
          200: {
            description: "Total revenue",
            ...averageOrderValueSchema,
          },
        },
      },
    },
    controller.getAverageOrderValue,
  );
}
