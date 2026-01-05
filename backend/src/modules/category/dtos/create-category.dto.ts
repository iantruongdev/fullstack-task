import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class CreateCategoryDto {
	@ApiProperty({ description: 'Category name', example: 'Action' })
	@IsString()
	@MinLength(1)
	name: string;

	@ApiProperty({ description: 'Category description', example: 'Action category description' })
	@IsString()
	@MinLength(1)
	description: string;
}