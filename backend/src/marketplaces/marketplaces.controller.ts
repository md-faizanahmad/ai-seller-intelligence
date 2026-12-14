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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { UpdateListingDto } from './dto/update-listing.dto.js';
import { ListMarketplaceQueryDto } from './dto/list-marketplace-query.dto.js';
import { MarketplacesService } from './marketplaces.service.js';

@Controller('marketplaces/listings')
@UseGuards(JwtAuthGuard)
export class MarketplacesController {
  constructor(private readonly marketplacesService: MarketplacesService) {}

  /**
   * Create a marketplace listing.
   * POST /marketplaces/listings
   */
  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateListingDto,
  ) {
    return this.marketplacesService.create(req.user.id, dto);
  }

  /**
   * Get all listings, optionally filtered by marketplace.
   * GET /marketplaces/listings?marketplace=AMAZON
   */
  @Get()
  findAll(
    @Request() req: { user: { id: string } },
    @Query() query: ListMarketplaceQueryDto,
  ) {
    return this.marketplacesService.findAll(req.user.id, query.marketplace);
  }

  /**
   * Get a listing by ID.
   * GET /marketplaces/listings/:id
   */
  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.marketplacesService.findOne(req.user.id, id);
  }

  /**
   * Update a marketplace listing.
   * PATCH /marketplaces/listings/:id
   */
  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateListingDto,
  ) {
    return this.marketplacesService.update(req.user.id, id, dto);
  }

  /**
   * Delete a marketplace listing.
   * DELETE /marketplaces/listings/:id
   */
  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.marketplacesService.remove(req.user.id, id);
  }
}
