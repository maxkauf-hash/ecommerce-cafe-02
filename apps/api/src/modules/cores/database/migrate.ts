import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Database } from "./client.js";

export const runMigrations = async (db: Database) => {
  await migrate(db, { migrationsFolder: "./drizzle" });
};
