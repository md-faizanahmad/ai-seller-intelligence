import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AnalyticsQueryDto } from './dto/analytics-query.dto.js';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getOverview(req.user.userId, query.period);
  }

  @Get('sales-trends')
  getSalesTrends(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getSalesTrends(req.user.userId, query.period);
  }

  @Get('profit-trends')
  getProfitTrends(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getProfitTrends(req.user.userId, query.period);
  }

  @Get('order-status')
  getOrderStatus(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getOrderStatus(req.user.userId, query.period);
  }

  @Get('marketplace-performance')
  getMarketplacePerformance(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getMarketplacePerformance(
      req.user.userId,
      query.period,
    );
  }

  @Get('customer-location')
  getCustomerLocation(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getCustomerLocation(
      req.user.userId,
      query.period,
    );
  }

  @Get('payment-method')
  getPaymentMethod(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getPaymentMethod(
      req.user.userId,
      query.period,
    );
  }

  @Get('top-products')
  getTopProducts(
    @Request() req: { user: { userId: string } },
    @Query() query: AnalyticsQueryDto,
  ) {
    return this.analyticsService.getTopProducts(req.user.userId, query.period);
  }
}
