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
    // Preserve the original seller SKU exactly.
    const skuCode = sellerSku || null;
    const normalizedName = productName?.trim() || null;

    // Without either identifier, keep the order item unlinked.
    if (!skuCode && !normalizedName) {
      return null;
    }

    // Find an existing product using its associated seller SKU.
    if (skuCode) {
      const existingSku = await tx.sKU.findFirst({
        where: {
          skuCode,
          product: {
            userId,
            sourceMarketplace: marketplace,
          },
        },
        select: {
          productId: true,
        },
      });

      if (existingSku) {
        // Update the product name only when a new name is available.
        if (normalizedName) {
          await tx.product.update({
            where: {
              id: existingSku.productId,
            },
            data: {
              name: normalizedName,
            },
          });
        }

        return existingSku.productId;
      }
    }

    // When SKU is unavailable, look for an existing standalone product.
    if (!skuCode && normalizedName) {
      const existingProduct = await tx.product.findFirst({
        where: {
          userId,
          sourceMarketplace: marketplace,
          name: normalizedName,
          skus: {
            none: {},
          },
        },
        select: {
          id: true,
        },
      });

      if (existingProduct) {
        return existingProduct.id;
      }
    }

    // Create a new product.
    const product = await tx.product.create({
      data: {
        userId,
        name: normalizedName,
        sourceMarketplace: marketplace,
      },
      select: {
        id: true,
      },
    });

    // Store seller SKU separately using the SKU model.
    if (skuCode) {
      await tx.sKU.create({
        data: {
          productId: product.id,
          skuCode,
        },
      });
    }

    return product.id;
  }
}
