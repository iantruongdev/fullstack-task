import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";


export class UpdateCategoryDto {
	@ApiProperty({ description: 'Category name', example: 'Top Games' })
	@IsString()
	name?: string;

	@ApiProperty({ description: 'Category description', example: 'Top Games category description' })
	@IsString()
	@IsOptional()
	description?: string;
}