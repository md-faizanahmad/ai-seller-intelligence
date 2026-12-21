import { Injectable } from '@nestjs/common';
import { Marketplace, Prisma } from '@prisma/client';

@Injectable()
export class OrderImportProductService {
  async findOrCreateProduct(
    tx: Prisma.TransactionClient,
    userId: string,
    marketplace: Marketplace,
    sellerSku: string,
    productName: string | null,
  ): Promise<string | null> {
    const normalizedSku = sellerSku?.trim() || null;
    const normalizedName = productName?.trim() || null;

    // Without either identifier, the order item remains unlinked.
    if (!normalizedSku && !normalizedName) {
      return null;
    }

    if (normalizedSku) {
      // The composite unique key prevents duplicate marketplace products.
      const product = await tx.product.upsert({
        where: {
          userId_sourceMarketplace_sourceSellerSku: {
            userId,
            sourceMarketplace: marketplace,
            sourceSellerSku: normalizedSku,
          },
        },
        create: {
          userId,
          name: normalizedName,
          sourceMarketplace: marketplace,
          sourceSellerSku: normalizedSku,
        },
        // Preserve an existing product name when the report has no name.
        update: normalizedName ? { name: normalizedName } : {},
        select: { id: true },
      });

      return product.id;
    }

    // Without a seller SKU, use an exact marketplace + product-name match.
    const existingProduct = await tx.product.findFirst({
      where: {
        userId,
        sourceMarketplace: marketplace,
        sourceSellerSku: null,
        name: normalizedName,
      },
      select: { id: true },
    });

    if (existingProduct) {
      return existingProduct.id;
    }

    const product = await tx.product.create({
      data: {
        userId,
        name: normalizedName,
        sourceMarketplace: marketplace,
        sourceSellerSku: null,
      },
      select: { id: true },
    });

    return product.id;
  }
}
