import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Marketplace } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateListingDto } from './dto/create-listing.dto.js';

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
}
