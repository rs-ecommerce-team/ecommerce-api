import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class AddToCartDto {
  @IsInt()
  @IsPositive()
  productId!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  quantity?: number;
}
