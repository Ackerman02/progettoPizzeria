// ─────────────────────────────────────────────────────────────
// Client Prisma singleton.
// In sviluppo Next.js ricarica i moduli ad ogni hot-reload: senza singleton
// si aprirebbero troppe connessioni al database. Conserviamo l'istanza su globalThis.
// ─────────────────────────────────────────────────────────────
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
