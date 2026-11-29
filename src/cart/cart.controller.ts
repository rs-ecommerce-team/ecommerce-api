import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser('id') userId: User['id']) {
    return this.cartService.getCart(userId);
  }

  @Post()
  addItem(@CurrentUser('id') userId: User['id'], @Body() dto: AddToCartDto) {
    return this.cartService.addItem(userId, dto);
  }

  @Patch(':productId')
  updateQuantity(
    @CurrentUser('id') userId: User['id'],
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemQuantity(userId, productId, dto.quantity);
  }

  @Delete(':productId')
  removeItem(
    @CurrentUser('id') userId: User['id'],
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeItem(userId, productId);
  }

  @Delete()
  clearCart(@CurrentUser('id') userId: User['id']) {
    return this.cartService.clearCart(userId);
  }
}
