import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Marketplace, ListingStatus } from '@prisma/client';

export class CreateListingDto {
  @IsUUID()
  skuId!: string;

  @IsEnum(Marketplace)
  marketplace!: Marketplace;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  sellerSku!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalListingId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  marketplaceProductId?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  sellingPrice!: number;

  @IsOptional()
  @IsEnum(ListingStatus)
  status?: ListingStatus;
}
