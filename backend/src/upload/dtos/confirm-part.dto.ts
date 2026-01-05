import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmPartDto {
  @ApiProperty()
  @IsString()
  uploadId: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  partNumber: number;

  @ApiProperty()
  @IsString()
  etag: string;
}