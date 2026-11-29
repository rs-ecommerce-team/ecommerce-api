import { IsInt, IsPositive } from 'class-validator';

export class FavoriteDto {
  @IsInt()
  @IsPositive()
  productId!: number;
}
