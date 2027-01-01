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

  // Dashboard overview and KPI metrics.
  getOverview(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.overviewService.getOverview(userId, period);
  }

  // Revenue and profitability trends.
  getSalesTrends(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.trendsService.getSalesTrends(userId, period);
  }

  getProfitTrends(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.trendsService.getProfitTrends(userId, period);
  }

  // Order, marketplace and product breakdowns.
  getOrderStatus(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.breakdownService.getOrderStatus(userId, period);
  }

  getMarketplacePerformance(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    return this.breakdownService.getMarketplacePerformance(userId, period);
  }

  // Customer location breakdown.
  getCustomerLocation(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    return this.breakdownService.getCustomerLocation(userId, period);
  }

  // Payment method breakdown.
  getPaymentMethod(
    userId: string,
    period: AnalyticsQueryDto['period'] = '30d',
  ) {
    return this.breakdownService.getPaymentMethod(userId, period);
  }

  getTopProducts(userId: string, period: AnalyticsQueryDto['period'] = '30d') {
    return this.breakdownService.getTopProducts(userId, period);
  }
}
