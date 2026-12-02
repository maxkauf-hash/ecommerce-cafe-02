import type { FastifyInstance } from "fastify";
import { and, count, gte, inArray, lt, lte, sum } from "drizzle-orm";
import { orders } from "../../cores/database/schema/index.js";

export interface DashboardDateFilter {
  startDate?: string;
  endDate?: string;
}

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function endDateCondition(value: string) {
  if (DATE_ONLY_REGEX.test(value)) {
    const end = new Date(`${value}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    return lt(orders.createdAt, end);
  }

  return lte(orders.createdAt, new Date(value));
}

function paidOrdersWhere(filter: DashboardDateFilter = {}) {
  return and(
    inArray(orders.status, ["PAID", "FULFILLED"]),
    filter.startDate
      ? gte(orders.createdAt, new Date(filter.startDate))
      : undefined,
    filter.endDate ? endDateCondition(filter.endDate) : undefined,
  );
}

export async function totalRevenue(
  fastify: FastifyInstance,
  filter: DashboardDateFilter = {},
) {
  const rows = await fastify.db
    .select({
      totalCents: sum(orders.totalCents),
    })
    .from(orders)
    .where(paidOrdersWhere(filter));

  return {
    totalCents: rows[0]?.totalCents ?? "0",
    totalEur: Number(rows[0]?.totalCents ?? 0) / 100,
  };
}

export async function totalOrders(
  fastify: FastifyInstance,
  filter: DashboardDateFilter = {},
) {
  const rows = await fastify.db
    .select({
      total: count(orders.id),
    })
    .from(orders)
    .where(paidOrdersWhere(filter));

  return {
    total: rows[0]?.total ?? 0,
  };
}

export async function averageOrderValue(
  fastify: FastifyInstance,
  filter: DashboardDateFilter = {},
) {
  const [revenue, ordersCount] = await Promise.all([
    totalRevenue(fastify, filter),
    totalOrders(fastify, filter),
  ]);

  const totalCents = Number(revenue.totalCents);
  
  return {
    avgCents: ordersCount.total > 0 ? totalCents / ordersCount.total : 0,
    avgEur: ordersCount.total > 0 ? revenue.totalEur / ordersCount.total : 0,
  };
}