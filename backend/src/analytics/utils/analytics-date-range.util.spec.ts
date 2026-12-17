import { describe, expect, it } from 'vitest';
import { getAnalyticsDateRange } from './analytics-date-range.util.js';

describe('getAnalyticsDateRange', () => {
  const now = new Date(2026, 11, 17, 14, 30, 0);

  it('should return today date range', () => {
    const result = getAnalyticsDateRange('today', now);

    expect(result.startDate).toEqual(new Date(2026, 11, 17, 0, 0, 0, 0));
    expect(result.endDate).toEqual(new Date(2026, 11, 17, 23, 59, 59, 999));
  });

  it('should return last 7 days date range', () => {
    const result = getAnalyticsDateRange('7d', now);

    expect(result.startDate).toEqual(new Date(2026, 11, 11, 0, 0, 0, 0));
  });

  it('should return last 30 days date range', () => {
    const result = getAnalyticsDateRange('30d', now);

    expect(result.startDate).toEqual(new Date(2026, 10, 18, 0, 0, 0, 0));
  });

  it('should return current month date range', () => {
    const result = getAnalyticsDateRange('month', now);

    expect(result.startDate).toEqual(new Date(2026, 11, 1, 0, 0, 0, 0));
  });

  it('should return current year date range', () => {
    const result = getAnalyticsDateRange('year', now);

    expect(result.startDate).toEqual(new Date(2026, 0, 1, 0, 0, 0, 0));
  });

  it('should return empty range for all time', () => {
    expect(getAnalyticsDateRange('all', now)).toEqual({});
  });

  it('should default to last 30 days', () => {
    const result = getAnalyticsDateRange(undefined, now);

    expect(result.startDate).toEqual(new Date(2026, 10, 18, 0, 0, 0, 0));
  });
});
