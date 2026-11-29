import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { FavoritesService } from './favorites.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  findAll(@CurrentUser('id') userId: User['id']) {
    return this.favoritesService.findAllByUser(userId);
  }

  @Post(':productId')
  add(
    @CurrentUser('id') userId: User['id'],
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.add(userId, productId);
  }

  @Delete(':productId')
  remove(
    @CurrentUser('id') userId: User['id'],
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.remove(userId, productId);
  }
}
