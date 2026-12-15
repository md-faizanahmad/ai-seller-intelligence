import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateExpenseDto) {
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

    return this.prisma.expense.create({
      data: {
        skuId: sku.id,
        type: dto.type,
        amount: new Prisma.Decimal(dto.amount.toFixed(2)),
        description: dto.description?.trim(),
        expenseDate: new Date(dto.expenseDate),
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.expense.findMany({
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
        expenseDate: 'desc',
      },
    });
  }

  async findOne(userId: string, id: string) {
    const expense = await this.prisma.expense.findFirst({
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

    if (!expense) {
      throw new NotFoundException('Expense not found');
    }

    return expense;
  }

  async update(userId: string, id: string, dto: Partial<CreateExpenseDto>) {
    await this.findOne(userId, id);

    const { skuId, amount, expenseDate, ...rest } = dto;

    if (skuId) {
      const sku = await this.prisma.sKU.findFirst({
        where: {
          id: skuId,
          product: { userId },
        },
        select: { id: true },
      });

      if (!sku) {
        throw new NotFoundException(
          'SKU not found or does not belong to this seller',
        );
      }
    }

    return this.prisma.expense.update({
      where: { id },
      data: {
        ...rest,
        ...(skuId && { skuId }),
        ...(amount !== undefined && {
          amount: new Prisma.Decimal(amount.toFixed(2)),
        }),
        ...(expenseDate && {
          expenseDate: new Date(expenseDate),
        }),
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.expense.delete({
      where: { id },
    });

    return { message: 'Expense deleted successfully' };
  }
}
