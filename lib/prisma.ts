// lib/prisma.ts
import { PrismaClient } from '@/lib/generated/prisma'
import { withAccelerate } from '@prisma/extension-accelerate'

/**
 * In dev, Next.js hot-reloads can create multiple Prisma instances.
 * We store it on the global object to avoid exhausting DB connections.
 */
const globalForPrisma = global as unknown as {
  prisma?: PrismaClient
}

function createPrismaClient() {
  if (process.env.NODE_ENV === 'production') {
    // Production: Accelerate for caching/edge
    return new PrismaClient().$extends(withAccelerate())
  } else {
    // Development: raw Prisma for easier debugging
    return new PrismaClient()
  }
}

// Use a singleton in dev, always fresh in prod/edge
export const prisma =
  process.env.NODE_ENV === 'production'
    ? createPrismaClient()
    : globalForPrisma.prisma ?? (globalForPrisma.prisma = createPrismaClient())

// Safety: never export null
if (!prisma) {
  throw new Error('Prisma client failed to initialize')
}

export default prisma
