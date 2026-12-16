import { describe, it, expect, beforeEach } from 'vitest';
import { ExpenseType } from '@prisma/client';
import { ExpenseGroupMapper, GroupedExpense } from './expense-group.mapper.js';
import { NormalizedExpenseRow } from './normalized-expense.mapper.js';

describe('ExpenseGroupMapper', () => {
  let mapper: ExpenseGroupMapper;

  beforeEach(() => {
    mapper = new ExpenseGroupMapper();
  });

  const createExpense = (
    overrides: Partial<NormalizedExpenseRow> = {},
  ): NormalizedExpenseRow => ({
    sellerSku: 'SKU-001',
    type: ExpenseType.MARKETPLACE_FEE,
    amount: 100,
    expenseDate: new Date('2026-12-15'),
    description: 'Commission fee',
    ...overrides,
  });

  it('should be defined', () => {
    expect(mapper).toBeDefined();
  });

  it('should group identical expenses and sum amounts', () => {
    const rows = [
      createExpense({ amount: 100 }),
      createExpense({ amount: 50 }),
    ];

    const result = mapper.groupRows(rows);

    expect(result).toHaveLength(1);
    expect(result[0]!.amount).toBe(150);
  });

  it('should keep different SKUs separate', () => {
    const result = mapper.groupRows([
      createExpense({ sellerSku: 'SKU-001' }),
      createExpense({ sellerSku: 'SKU-002' }),
    ]);

    expect(result).toHaveLength(2);
  });

  it('should keep different expense types separate', () => {
    const result = mapper.groupRows([
      createExpense({ type: ExpenseType.MARKETPLACE_FEE }),
      createExpense({ type: ExpenseType.SHIPPING }),
    ]);

    expect(result).toHaveLength(2);
  });

  it('should keep different dates separate', () => {
    const result = mapper.groupRows([
      createExpense({
        expenseDate: new Date('2026-12-15'),
      }),
      createExpense({
        expenseDate: new Date('2026-12-16'),
      }),
    ]);

    expect(result).toHaveLength(2);
  });

  it('should keep different descriptions separate', () => {
    const result = mapper.groupRows([
      createExpense({ description: 'Commission' }),
      createExpense({ description: 'Shipping' }),
    ]);

    expect(result).toHaveLength(2);
  });

  it('should handle empty input', () => {
    expect(mapper.groupRows([])).toEqual([]);
  });

  it('should round grouped amounts to two decimal places', () => {
    const result = mapper.groupRows([
      createExpense({ amount: 10.125 }),
      createExpense({ amount: 10.125 }),
    ]);

    expect(result[0]!.amount).toBe(20.25);
  });

  it('should preserve null descriptions', () => {
    const result = mapper.groupRows([createExpense({ description: null })]);

    expect(result[0]!.description).toBeNull();
  });
});
