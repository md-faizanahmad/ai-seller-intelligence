import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.$transaction(async (tx) => {
    const orderItems = await tx.orderItem.deleteMany();
    const orders = await tx.order.deleteMany();
    const expenses = await tx.expense.deleteMany();
    const products = await tx.product.deleteMany();

    return {
      deletedOrderItems: orderItems.count,
      deletedOrders: orders.count,
      deletedExpenses: expenses.count,
      deletedProducts: products.count,
    };
  });

  console.log('Successfully deleted records:');
  console.table(result);
}

main()
  .catch((error) => {
    console.error('Cleanup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
