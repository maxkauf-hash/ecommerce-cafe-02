import { pgEnum } from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', ['USER', 'ADMIN']);

export const grindOptionEnum = pgEnum('grind_option', [
  'WHOLE_BEAN',
  'ESPRESSO',
  'FILTER',
  'FRENCH_PRESS',
]);

export const orderStatusEnum = pgEnum('order_status', [
  'PENDING',
  'PAID',
  'CANCELLED',
  'FULFILLED',
]);
