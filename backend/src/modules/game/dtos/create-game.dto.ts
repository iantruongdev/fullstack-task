import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, MinLength, IsUrl, IsDate } from 'class-validator';

export class CreateGameDto {
  @ApiProperty({ description: 'Game name', example: 'The Witcher 3: Wild Hunt' })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({ description: 'Game description', example: 'An epic RPG adventure...' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Category ID', example: 1 })
  @IsNumber()
  categoryId: number;


  @ApiProperty({ description: 'Game image URL', example: 'https://example.com/image.jpg', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ description: 'Release date', example: '2026-01-01T00:00:00Z' })
  @IsDate()
  releaseDate: Date;

  @ApiProperty({ description: 'Game price', example: 100 })
  @IsNumber()
  price: number;

  @ApiProperty({ description: 'Publisher name', example: 'USD.NET' })
  @IsString()
  @MinLength(3)
  publisher: string;
}
