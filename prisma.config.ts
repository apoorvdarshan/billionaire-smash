import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma ORM 7 reads the database URL from this file, not from schema.prisma.
// process.env is read directly instead of the env() helper so `prisma generate`
// still works when DATABASE_URL is unset (Workers Builds sets no database
// variables). Without DATABASE_URL, CLI commands use the local SQLite file.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  },
});
