import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNumber, IsString, Min, IsDate, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
export class ListGamesDto {
  @ApiProperty({ description: 'Page number', example: 1, required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', example: 10, required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiProperty({ description: 'Search by name', example: 'Witcher', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Filter by release date', example: '2026-01-01T00:00:00.000Z', required: false })
  @IsOptional()
  @IsDate()
  releaseDate?: Date;

  @ApiProperty({ description: 'Filter by publisher', example: 'CD Projekt Red', required: false })
  @IsOptional()
  @IsString()
  publisher?: string;


  @ApiProperty({ description: 'Filter by price from lowest to highest or highest to lowest', enum: ['ASC', 'DESC'], required: false })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  priceOrder?: 'ASC' | 'DESC';

  @ApiProperty({ description: 'Filter by category ID', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  categoryId?: number;
}
