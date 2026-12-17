import { IsIn, IsOptional } from 'class-validator';

export class AnalyticsQueryDto {
  @IsOptional()
  @IsIn(['today', '7d', '30d', 'month', 'year', 'all'])
  period?: 'today' | '7d' | '30d' | 'month' | 'year' | 'all' = '30d';
}
