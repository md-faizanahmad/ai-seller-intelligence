import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Marketplace } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { UpdateListingDto } from './dto/update-listing.dto.js';
import { MarketplacesService } from './marketplaces.service.js';

@Controller('marketplaces/listings')
@UseGuards(JwtAuthGuard)
export class MarketplacesController {
  constructor(private readonly marketplacesService: MarketplacesService) {}

  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateListingDto,
  ) {
    return this.marketplacesService.create(req.user.id, dto);
  }

  @Get()
  findAll(
    @Request() req: { user: { id: string } },
    @Query('marketplace') marketplace?: Marketplace,
  ) {
    return this.marketplacesService.findAll(req.user.id, marketplace);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.marketplacesService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateListingDto,
  ) {
    return this.marketplacesService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.marketplacesService.remove(req.user.id, id);
  }
}
