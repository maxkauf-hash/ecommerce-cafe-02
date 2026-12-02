import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import {
  averageOrderValue,
  totalOrders,
  totalRevenue,
  type DashboardDateFilter,
} from "../services/dashboard.service.js";

export function createDashboardController(fastify: FastifyInstance) {
  return {
    async getRevenue(
      request: FastifyRequest<{ Querystring: DashboardDateFilter }>,
      reply: FastifyReply,
    ) {
      const revenue = await totalRevenue(fastify, request.query);
      return reply.send(revenue);
    },

    async getOrders(
      request: FastifyRequest<{ Querystring: DashboardDateFilter }>,
      reply: FastifyReply,
    ) {
      const orders = await totalOrders(fastify, request.query);
      return reply.send(orders);
    },

    async getAverageOrderValue(
      request: FastifyRequest<{ Querystring: DashboardDateFilter }>,
      reply: FastifyReply,
    ) {
      const value = await averageOrderValue(fastify, request.query);
      return reply.send(value);
    },
  };
}

export type DashboardController = ReturnType<typeof createDashboardController>;
