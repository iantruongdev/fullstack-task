import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min, Max, MinLength, IsUrl } from 'class-validator';
import { TGameCategory } from '@/models/game';

export class UpdateGameDto {
  @ApiProperty({ description: 'Game title', example: 'The Witcher 3: Wild Hunt', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiProperty({ description: 'Game description', example: 'An epic RPG adventure...', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Category ID', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  categoryId?: number;

  @ApiProperty({ description: 'Game price', example: 100, required: false })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiProperty({ description: 'Game image URL', example: 'https://example.com/image.jpg', required: false })
  @IsOptional()
  @IsString()
  @IsUrl()
  imageUrl?: string;

  @ApiProperty({ description: 'Release year', example: 2015, required: false })
  @IsOptional()
  @IsNumber()
  @Min(new Date().getFullYear() - 10)
  @Max(new Date().getFullYear() + 5)
  releaseYear?: number;

  @ApiProperty({ description: 'Publisher name', example: 'CD Projekt Red', required: false })
  @IsOptional()
  @IsString()
  publisher?: string;
}
