import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    const listingIds = [
      ...new Set(dto.items.map((item) => item.marketplaceListingId)),
    ];

    const listings = await this.prisma.marketplaceListing.findMany({
      where: {
        id: { in: listingIds },
        marketplace: dto.marketplace,
        sku: {
          product: {
            userId,
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (listings.length !== listingIds.length) {
      throw new NotFoundException(
        'One or more marketplace listings were not found or do not belong to this seller',
      );
    }

    try {
      return await this.prisma.order.create({
        data: {
          userId,
          marketplace: dto.marketplace,
          externalOrderId: dto.externalOrderId.trim(),
          orderStatus: dto.orderStatus,
          orderDate: new Date(dto.orderDate),
          totalAmount: new Prisma.Decimal(dto.totalAmount.toFixed(2)),
          items: {
            create: dto.items.map((item) => ({
              marketplaceListingId: item.marketplaceListingId,
              quantity: item.quantity,
              unitPrice: new Prisma.Decimal(item.unitPrice.toFixed(2)),
            })),
          },
        },
        include: {
          items: {
            include: {
              marketplaceListing: {
                select: {
                  id: true,
                  sellerSku: true,
                  marketplace: true,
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
        throw new ConflictException(
          'An order with this external order ID already exists for this marketplace',
        );
      }

      throw error;
    }
  }

  async findAll(userId: string, query: ListOrdersQueryDto) {
    const {
      marketplace,
      orderStatus,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      userId,
      ...(marketplace && { marketplace }),
      ...(orderStatus && { orderStatus }),
      ...(startDate || endDate
        ? {
            orderDate: {
              ...(startDate && {
                gte: new Date(startDate),
              }),
              ...(endDate && {
                lte: new Date(endDate),
              }),
            },
          }
        : {}),
    };

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: {
            include: {
              marketplaceListing: {
                select: {
                  id: true,
                  sellerSku: true,
                  marketplace: true,
                },
              },
            },
          },
        },
        orderBy: {
          orderDate: 'desc',
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        items: {
          include: {
            marketplaceListing: {
              select: {
                id: true,
                sellerSku: true,
                marketplace: true,
                sellingPrice: true,
                sku: {
                  select: {
                    id: true,
                    skuCode: true,
                    costPrice: true,
                    product: {
                      select: {
                        id: true,
                        name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async update(userId: string, id: string, dto: UpdateOrderDto) {
    await this.findOne(userId, id);

    const { marketplace, externalOrderId, items, ...updateData } = dto;

    if (items !== undefined) {
      throw new ConflictException(
        'Order items cannot be modified through this endpoint. A dedicated order-item adjustment workflow is required.',
      );
    }

    return this.prisma.order.update({
      where: {
        id,
        userId,
      },
      data: {
        ...updateData,
        ...(updateData.orderDate !== undefined && {
          orderDate: new Date(updateData.orderDate),
        }),
        ...(updateData.totalAmount !== undefined && {
          totalAmount: new Prisma.Decimal(updateData.totalAmount.toFixed(2)),
        }),
      },
      include: {
        items: {
          include: {
            marketplaceListing: {
              select: {
                id: true,
                sellerSku: true,
                marketplace: true,
              },
            },
          },
        },
      },
    });
  }

  async remove(userId: string, id: string) {
    const order = await this.findOne(userId, id);

    if (order.items.length > 0) {
      throw new ConflictException(
        'This order cannot be deleted because it contains historical order items.',
      );
    }

    await this.prisma.order.delete({
      where: {
        id: order.id,
        userId,
      },
    });

    return {
      message: 'Order deleted successfully',
    };
  }
}
