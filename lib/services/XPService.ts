import { PrismaClient } from '../generated/prisma/client';
import { XPEvent } from '../../types';

const prisma = new PrismaClient();

export class XPService {
  static async grantXP(
    userId: number,
    amount: number,
    source: XPEvent['source'],
    description: string
  ): Promise<void> {
    // Add XP to user's total
    await prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: {
          increment: amount
        }
      }
    });
    
    // Log XP event
    await prisma.xPEvent.create({
      data: {
        userId,
        amount,
        source,
        description
      }
    });
  }
  
  static async getXPHistory(userId: number): Promise<XPEvent[]> {
    return await prisma.xPEvent.findMany({
      where: {
        userId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }
}