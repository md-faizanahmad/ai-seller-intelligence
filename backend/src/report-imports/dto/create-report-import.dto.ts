import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Marketplace } from '@prisma/client';

export class CreateReportImportDto {
  @IsEnum(Marketplace)
  marketplace!: Marketplace;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  reportType?: string;
}
