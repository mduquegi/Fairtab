import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

// Cambiamos esta llave cuando agregamos columnas nuevas en schema.prisma
// para que en desarrollo se renueve la instancia guardada en memoria global
const PRISMA_SINGLETON_KEY = "prisma_v3_subscriptions";

const globalForPrisma = globalThis as unknown as Record<
  string,
  PrismaClient | undefined
>;

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Falta la variable de entorno DATABASE_URL en .env");
  }

  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
}

// Patron Singleton: reutiliza una sola conexion durante Hot Reload en desarrollo
export const db =
  globalForPrisma[PRISMA_SINGLETON_KEY] ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma[PRISMA_SINGLETON_KEY] = db;
}
