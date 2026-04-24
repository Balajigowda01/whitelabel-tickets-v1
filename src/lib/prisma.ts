import { PrismaClient } from "@prisma/client";

/**
 * Vercel Production Lockdown: Prisma Singleton
 * 
 * In a serverless environment (Next.js/Vercel), hot-reloading can cause 
 * "Too many connections" errors by creating multiple Prisma Client instances.
 * This pattern ensures a single instance persists across the lifecycle.
 */

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Only enable verbose logging in development to keep production logs lean
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
