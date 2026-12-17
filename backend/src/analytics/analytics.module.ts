import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller.js';
import { AnalyticsService } from './analytics.service.js';
import { AnalyticsOverviewService } from './services/analytics-overview.service.js';
import { AnalyticsTrendsService } from './services/analytics-trends.service.js';
import { AnalyticsBreakdownService } from './services/analytics-breakdown.service.js';

@Module({
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    AnalyticsOverviewService,
    AnalyticsTrendsService,
    AnalyticsBreakdownService,
  ],
})
export class AnalyticsModule {}
