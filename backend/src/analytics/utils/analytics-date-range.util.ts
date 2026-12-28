import type { AnalyticsQueryDto } from '../dto/analytics-query.dto.js';

export interface AnalyticsDateRange {
  startDate?: Date;
  endDate?: Date;
}

export function getAnalyticsDateRange(
  period: AnalyticsQueryDto['period'] = '30d',
  now = new Date(),
): AnalyticsDateRange {
  const startDate = new Date(now);
  const endDate = new Date(now);

  endDate.setHours(23, 59, 59, 999);

  switch (period) {
    case 'today':
      startDate.setHours(0, 0, 0, 0);
      break;

    case '7d':
      startDate.setDate(startDate.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;

    case '30d':
      startDate.setDate(startDate.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);
      break;

    case '3m':
      startDate.setMonth(startDate.getMonth() - 3);
      startDate.setHours(0, 0, 0, 0);
      break;

    case '6m':
      startDate.setMonth(startDate.getMonth() - 6);
      startDate.setHours(0, 0, 0, 0);
      break;

    case 'month':
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;

    case 'year':
      startDate.setMonth(0, 1);
      startDate.setHours(0, 0, 0, 0);
      break;

    case 'all':
      return {};

    default:
      startDate.setDate(startDate.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);
  }

  return {
    startDate,
    endDate,
  };
}
