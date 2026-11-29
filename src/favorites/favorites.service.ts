import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  add(userId: number, productId: number) {
    return this.prisma.favorite.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      update: {},
      create: {
        userId,
        productId,
      },
    });
  }

  async remove(userId: number, productId: number) {
    try {
      await this.prisma.favorite.delete({
        where: {
          userId_productId: { userId, productId },
        },
      });
      return { success: true, message: 'Product deleted from favorites' };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Product not found');
      }
      throw error;
    }
  }

  findAllByUser(userId: number) {
    return this.prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
