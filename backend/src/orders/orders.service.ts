import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';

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
}
