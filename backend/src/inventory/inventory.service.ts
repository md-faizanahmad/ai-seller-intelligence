import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { UpdateInventoryDto } from './dto/update-inventory.dto.js';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateInventoryDto) {
    const sku = await this.prisma.sKU.findFirst({
      where: {
        id: dto.skuId,
        product: { userId },
      },
      select: { id: true },
    });

    if (!sku) {
      throw new NotFoundException(
        'SKU not found or does not belong to this seller',
      );
    }

    try {
      return await this.prisma.inventory.create({
        data: {
          skuId: sku.id,
          quantity: dto.quantity,
          lowStockThreshold: dto.lowStockThreshold ?? 5,
        },
        include: {
          sku: {
            select: {
              id: true,
              skuCode: true,
              product: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Inventory already exists for this SKU');
      }

      throw error;
    }
  }

  async findAll(userId: string) {
    return this.prisma.inventory.findMany({
      where: {
        sku: {
          product: { userId },
        },
      },
      include: {
        sku: {
          select: {
            id: true,
            skuCode: true,
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const inventory = await this.prisma.inventory.findFirst({
      where: {
        id,
        sku: {
          product: { userId },
        },
      },
      include: {
        sku: {
          select: {
            id: true,
            skuCode: true,
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }

    return inventory;
  }

  async update(userId: string, id: string, dto: UpdateInventoryDto) {
    await this.findOne(userId, id);

    return this.prisma.inventory.update({
      where: { id },
      data: {
        ...(dto.quantity !== undefined && {
          quantity: dto.quantity,
        }),
        ...(dto.lowStockThreshold !== undefined && {
          lowStockThreshold: dto.lowStockThreshold,
        }),
      },
    });
  }

  async findLowStock(userId: string) {
    const inventories = await this.prisma.inventory.findMany({
      where: {
        sku: {
          product: { userId },
        },
      },
      include: {
        sku: {
          select: {
            id: true,
            skuCode: true,
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        quantity: 'asc',
      },
    });

    return inventories.filter(
      (inventory) => inventory.quantity <= inventory.lowStockThreshold,
    );
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.inventory.delete({
      where: { id },
    });

    return {
      message: 'Inventory deleted successfully',
    };
  }
}
