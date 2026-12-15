import { IsEnum, IsOptional } from 'class-validator';
import { Marketplace } from '@prisma/client';

export class ListMarketplaceQueryDto {
  @IsOptional()
  @IsEnum(Marketplace)
  marketplace?: Marketplace;
}
