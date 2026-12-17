import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getOverview(req.user.userId);
  }

  @Get('sales-trends')
  getSalesTrends(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getSalesTrends(req.user.userId);
  }

  @Get('order-status')
  getOrderStatus(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getOrderStatus(req.user.userId);
  }

  @Get('marketplace-performance')
  getMarketplacePerformance(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getMarketplacePerformance(req.user.userId);
  }

  @Get('top-products')
  getTopProducts(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getTopProducts(req.user.userId);
  }

  @Get('expenses')
  getExpenseAnalytics(@Request() req: { user: { userId: string } }) {
    return this.analyticsService.getExpenseAnalytics(req.user.userId);
  }
}
