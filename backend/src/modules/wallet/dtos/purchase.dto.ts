import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min } from 'class-validator';

export class PurchaseDto {
  @ApiProperty({ description: 'Game ID', example: '1' })
  @IsString()
  gameId: string;

  @ApiProperty({ description: 'Price', example: 29.99 })
  @IsNumber()
  @Min(0.01)
  price: number;
}