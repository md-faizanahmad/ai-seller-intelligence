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
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Create an order.
   * POST /orders
   */
  @Post()
  create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.create(req.user.id, dto);
  }

  /**
   * Get all orders with optional filters and pagination.
   * GET /orders
   */
  @Get()
  findAll(
    @Request() req: { user: { id: string } },
    @Query() query: ListOrdersQueryDto,
  ) {
    return this.ordersService.findAll(req.user.id, query);
  }

  /**
   * Get an order by ID.
   * GET /orders/:id
   */
  @Get(':id')
  findOne(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.findOne(req.user.id, id);
  }

  /**
   * Update an order.
   * PATCH /orders/:id
   */
  @Patch(':id')
  update(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderDto,
  ) {
    return this.ordersService.update(req.user.id, id, dto);
  }

  /**
   * Delete an order.
   * DELETE /orders/:id
   */
  @Delete(':id')
  remove(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.remove(req.user.id, id);
  }
}
