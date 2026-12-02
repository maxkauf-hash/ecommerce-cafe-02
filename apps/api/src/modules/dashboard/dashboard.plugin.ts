import fp from "fastify-plugin";
import type { FastifyPluginAsync } from "fastify";
import { createDashboardController } from "./controllers/dashboard.controller.js";
import { dashboardRoutes } from "./routes/dashboard.routes.js";

const dashboardPlugin: FastifyPluginAsync = async (fastify) => {
  const controller = createDashboardController(fastify);
  await fastify.register(dashboardRoutes, { controller });
};

export default fp(dashboardPlugin, { name: "dashboard-plugin" });
