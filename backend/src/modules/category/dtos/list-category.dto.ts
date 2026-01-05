import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsNumber, Min } from "class-validator";
import { Type } from "class-transformer";

export class ListCategoriesDto {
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
}