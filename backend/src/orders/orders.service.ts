import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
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
              sellerSku: item.sellerSku,
              productName: item.productName,
              productId: item.productId,
              quantity: item.quantity,
              unitPrice:
                item.unitPrice !== undefined
                  ? new Prisma.Decimal(item.unitPrice.toFixed(2))
                  : null,
            })),
          },
        },
        include: {
          items: {
            include: {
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
        throw new ConflictException(
          'An order with this external order ID already exists.',
        );
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new NotFoundException('The selected product was not found.');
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

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new ConflictException('Start date cannot be later than end date.');
    }

    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      userId,
      ...(marketplace && { marketplace }),
      ...(orderStatus && { orderStatus }),
      ...(startDate || endDate
        ? {
            orderDate: {
              ...(startDate && { gte: new Date(startDate) }),
              ...(endDate && { lte: new Date(endDate) }),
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

    if (!order) {
      throw new NotFoundException('Order not found.');
    }

    return order;
  }

  async update(userId: string, id: string, dto: UpdateOrderDto) {
    await this.findOne(userId, id);

    return this.prisma.order.update({
      where: {
        id,
        userId,
      },
      data: {
        ...dto,
        ...(dto.orderDate !== undefined && {
          orderDate: new Date(dto.orderDate),
        }),
        ...(dto.totalAmount !== undefined && {
          totalAmount: new Prisma.Decimal(dto.totalAmount.toFixed(2)),
        }),
      },
      include: {
        items: {
          include: {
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
  }

  async remove(userId: string, id: string) {
    const order = await this.findOne(userId, id);

    await this.prisma.order.delete({
      where: {
        id: order.id,
        userId,
      },
    });

    return {
      message: 'Order deleted successfully.',
    };
  }
}
