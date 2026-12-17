import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsService } from './analytics.service.js';
import { AnalyticsOverviewService } from './services/analytics-overview.service.js';
import { AnalyticsTrendsService } from './services/analytics-trends.service.js';
import { AnalyticsBreakdownService } from './services/analytics-breakdown.service.js';

describe('AnalyticsService', () => {
  const overviewService = {
    getOverview: vi.fn(),
  };

  const trendsService = {
    getSalesTrends: vi.fn(),
    getProfitTrends: vi.fn(),
  };

  const breakdownService = {
    getOrderStatus: vi.fn(),
    getMarketplacePerformance: vi.fn(),
    getTopProducts: vi.fn(),
    getExpenseAnalytics: vi.fn(),
  };

  let service: AnalyticsService;

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AnalyticsService(
      overviewService as unknown as AnalyticsOverviewService,
      trendsService as unknown as AnalyticsTrendsService,
      breakdownService as unknown as AnalyticsBreakdownService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delegate overview requests', async () => {
    const result = { sales: { totalRevenue: 5000 } };
    overviewService.getOverview.mockResolvedValue(result);

    await expect(service.getOverview('user-1', '30d')).resolves.toBe(result);
    expect(overviewService.getOverview).toHaveBeenCalledWith('user-1', '30d');
  });

  it('should delegate sales trend requests', async () => {
    const result = [{ totalAmount: 1000 }];
    trendsService.getSalesTrends.mockResolvedValue(result);

    await expect(service.getSalesTrends('user-1', '7d')).resolves.toBe(result);
    expect(trendsService.getSalesTrends).toHaveBeenCalledWith('user-1', '7d');
  });

  it('should delegate profit trend requests', async () => {
    const result = [{ netProfit: 500 }];
    trendsService.getProfitTrends.mockResolvedValue(result);

    await expect(service.getProfitTrends('user-1', '30d')).resolves.toBe(
      result,
    );
    expect(trendsService.getProfitTrends).toHaveBeenCalledWith('user-1', '30d');
  });

  it('should delegate order status requests', async () => {
    const result = [{ orderStatus: 'DELIVERED' }];
    breakdownService.getOrderStatus.mockResolvedValue(result);

    await expect(service.getOrderStatus('user-1', '30d')).resolves.toBe(result);
    expect(breakdownService.getOrderStatus).toHaveBeenCalledWith(
      'user-1',
      '30d',
    );
  });

  it('should delegate marketplace performance requests', async () => {
    const result = [{ marketplace: 'AMAZON' }];
    breakdownService.getMarketplacePerformance.mockResolvedValue(result);

    await expect(
      service.getMarketplacePerformance('user-1', '30d'),
    ).resolves.toBe(result);
    expect(breakdownService.getMarketplacePerformance).toHaveBeenCalledWith(
      'user-1',
      '30d',
    );
  });

  it('should delegate top product requests', async () => {
    const result = [{ productId: 'product-1' }];
    breakdownService.getTopProducts.mockResolvedValue(result);

    await expect(service.getTopProducts('user-1', '30d')).resolves.toBe(result);
    expect(breakdownService.getTopProducts).toHaveBeenCalledWith(
      'user-1',
      '30d',
    );
  });

  it('should delegate expense analytics requests', async () => {
    const result = [{ type: 'SHIPPING' }];
    breakdownService.getExpenseAnalytics.mockResolvedValue(result);

    await expect(service.getExpenseAnalytics('user-1', '30d')).resolves.toBe(
      result,
    );
    expect(breakdownService.getExpenseAnalytics).toHaveBeenCalledWith(
      'user-1',
      '30d',
    );
  });
});
