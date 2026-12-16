import { describe, expect, it } from 'vitest';
import {
  NormalizedOrderMapper,
  NormalizedOrderStatus,
} from './normalized-order.mapper.js';

describe('NormalizedOrderMapper', () => {
  let mapper: NormalizedOrderMapper;

  beforeEach(() => {
    mapper = new NormalizedOrderMapper();
  });

  describe('normalizeStatus', () => {
    it.each([
      ['pending', NormalizedOrderStatus.PENDING],
      ['Unshipped', NormalizedOrderStatus.PENDING],
      ['confirmed', NormalizedOrderStatus.CONFIRMED],
      ['shipped', NormalizedOrderStatus.SHIPPED],
      ['In Transit', NormalizedOrderStatus.SHIPPED],
      ['delivered', NormalizedOrderStatus.DELIVERED],
      ['cancelled', NormalizedOrderStatus.CANCELLED],
      ['canceled', NormalizedOrderStatus.CANCELLED],
      ['returned', NormalizedOrderStatus.RETURNED],
      ['RTO', NormalizedOrderStatus.RTO],
      ['unknown-status', NormalizedOrderStatus.UNKNOWN],
    ])('maps %s to %s', (input, expected) => {
      expect(mapper.normalizeStatus(input)).toBe(expected);
    });
  });

  describe('parseDate', () => {
    it('parses a valid date', () => {
      expect(mapper.parseDate('2026-12-16')).toEqual(new Date('2026-12-16'));
    });

    it('returns null for an invalid date', () => {
      expect(mapper.parseDate('invalid-date')).toBeNull();
    });
  });

  describe('parseQuantity', () => {
    it('parses a positive integer', () => {
      expect(mapper.parseQuantity('5')).toBe(5);
    });

    it.each(['0', '-1', '1.5', 'abc', ''])(
      'returns null for invalid quantity: %s',
      (input) => {
        expect(mapper.parseQuantity(input)).toBeNull();
      },
    );
  });

  describe('parsePrice', () => {
    it('parses a normal price', () => {
      expect(mapper.parsePrice('1250.50')).toBe(1250.5);
    });

    it('parses formatted Indian currency', () => {
      expect(mapper.parsePrice('₹1,250.50')).toBe(1250.5);
    });

    it('returns null for empty or invalid values', () => {
      expect(mapper.parsePrice('')).toBeNull();
      expect(mapper.parsePrice('invalid')).toBeNull();
    });

    it('rejects negative prices', () => {
      expect(mapper.parsePrice('-100')).toBeNull();
    });
  });
});
