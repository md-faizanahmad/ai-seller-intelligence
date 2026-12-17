import { Injectable } from '@nestjs/common';
import type { AnalyticsQueryDto } from './dto/analytics-query.dto.js';
import { AnalyticsOverviewService } from './services/analytics-overview.service.js';
import { AnalyticsTrendsService } from './services/analytics-trends.service.js';
import { AnalyticsBreakdownService } from './services/analytics-breakdown.service.js';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly overviewService: AnalyticsOverviewService,
    private readonly trendsService: AnalyticsTrendsService,
    private readonly breakdownService: AnalyticsBreakdownService,
  ) {}

  // Dashboard overview and profitability KPIs.
  getOverview(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.overviewService.getOverview(userId, period);
  }

  // Revenue and profit trends over the selected reporting period.
  getSalesTrends(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.trendsService.getSalesTrends(userId, period);
  }

  getProfitTrends(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.trendsService.getProfitTrends(userId, period);
  }

  // Order, marketplace, product and expense breakdowns.
  getOrderStatus(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.breakdownService.getOrderStatus(userId, period);
  }

  getMarketplacePerformance(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    return this.breakdownService.getMarketplacePerformance(userId, period);
  }

  getTopProducts(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.breakdownService.getTopProducts(userId, period);
  }

  getExpenseAnalytics(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    return this.breakdownService.getExpenseAnalytics(userId, period);
  }
}
