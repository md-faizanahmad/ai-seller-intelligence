import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Marketplace } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { UpdateListingDto } from './dto/update-listing.dto.js';

@Injectable()
export class MarketplacesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateListingDto) {
    const sku = await this.prisma.sKU.findFirst({
      where: {
        id: dto.skuId,
        product: {
          userId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!sku) {
      throw new NotFoundException('SKU not found');
    }

    try {
      return await this.prisma.marketplaceListing.create({
        data: {
          skuId: sku.id,
          marketplace: dto.marketplace,
          sellerSku: dto.sellerSku.trim(),
          externalListingId: dto.externalListingId?.trim(),
          marketplaceProductId: dto.marketplaceProductId?.trim(),
          sellingPrice: new Prisma.Decimal(dto.sellingPrice.toFixed(2)),
          status: dto.status,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A listing already exists for this SKU and marketplace',
        );
      }

      throw error;
    }
  }

  async findAll(userId: string, marketplace?: Marketplace) {
    return this.prisma.marketplaceListing.findMany({
      where: {
        sku: {
          product: {
            userId,
          },
        },
        ...(marketplace && { marketplace }),
      },
      include: {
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
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const listing = await this.prisma.marketplaceListing.findFirst({
      where: {
        id,
        sku: {
          product: {
            userId,
          },
        },
      },
      include: {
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
    });

    if (!listing) {
      throw new NotFoundException('Marketplace listing not found');
    }

    return listing;
  }

  async update(userId: string, id: string, dto: UpdateListingDto) {
    await this.findOne(userId, id);

    const { skuId, ...updateData } = dto;

    try {
      return await this.prisma.marketplaceListing.update({
        where: { id },
        data: {
          ...updateData,
          ...(updateData.sellingPrice !== undefined && {
            sellingPrice: new Prisma.Decimal(
              updateData.sellingPrice.toFixed(2),
            ),
          }),
          ...(updateData.sellerSku !== undefined && {
            sellerSku: updateData.sellerSku.trim(),
          }),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A listing already exists for this SKU and marketplace',
        );
      }

      throw error;
    }
  }

  async remove(userId: string, id: string) {
    const listing = await this.findOne(userId, id);

    const orderItemCount = await this.prisma.orderItem.count({
      where: {
        marketplaceListingId: listing.id,
      },
    });

    if (orderItemCount > 0) {
      throw new ConflictException(
        'This listing cannot be deleted because it is referenced by historical orders. Set its status to INACTIVE instead.',
      );
    }

    await this.prisma.marketplaceListing.delete({
      where: {
        id: listing.id,
      },
    });

    return {
      message: 'Marketplace listing deleted successfully',
    };
  }
}
