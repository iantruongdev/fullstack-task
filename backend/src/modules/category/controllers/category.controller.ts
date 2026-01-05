import { Controller, Post, Body, Get, Query, Param, Patch, ParseIntPipe, UseGuards } from "@nestjs/common";
import { CategoryService } from "@/modules/category/services/category.service";
import { CreateCategoryDto } from "@/modules/category/dtos/create-category.dto";
import { ListCategoriesDto } from "@/modules/category/dtos/list-category.dto";
import { UpdateCategoryDto } from "../dtos/update-category.dto";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";

@ApiTags('Category')
@Controller('category')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Post()
	@ApiOperation({ summary: 'Create a new category' })
	@ApiBearerAuth()
	@UseGuards(AuthGuard('jwt'))
	create(@Body() createCategoryDto: CreateCategoryDto) {
		return this.categoryService.create(createCategoryDto);
	}

	@Get()
	@ApiOperation({ summary: 'Get all categories' })
	findAll(@Query() query: ListCategoriesDto) {
		return this.categoryService.findAll(query);
	}

	@Patch(':id')
	@ApiParam({
		name: 'id',
		type: Number,
		description: 'Category id',
		example: 1,
	})
	@ApiOperation({ summary: 'Update a category' })
	@ApiBearerAuth()
	@UseGuards(AuthGuard('jwt'))
	update(@Param('id', ParseIntPipe) id: number, @Body() updateCategoryDto: UpdateCategoryDto) {
		return this.categoryService.update(id, updateCategoryDto);
	}
}