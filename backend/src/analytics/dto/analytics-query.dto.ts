import { IsIn, IsOptional } from 'class-validator';

export const ANALYTICS_PERIODS = [
  'today',
  '7d',
  '30d',
  '3m',
  '6m',
  'month',
  'year',
  'all',
] as const;

export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

export class AnalyticsQueryDto {
  @IsOptional()
  @IsIn(ANALYTICS_PERIODS)
  period: AnalyticsPeriod = '30d';
}
