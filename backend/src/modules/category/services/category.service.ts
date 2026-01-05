import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Category } from "../entities/category.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateCategoryDto } from "@/modules/category/dtos/create-category.dto";
import { UpdateCategoryDto } from "@/modules/category/dtos/update-category.dto";
import { ListCategoriesDto } from "@/modules/category/dtos/list-category.dto";
import { PaginatedResponseDto } from "@/common/dtos/pagination-response.dto";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";

@Injectable()
export class CategoryService {
	constructor(
		@InjectRepository(Category)
		private readonly categoryRepository: Repository<Category>,

		@Inject(CACHE_MANAGER)
		private readonly cache: Cache,
	) {}

	async create(dto: CreateCategoryDto) {
		const category = this.categoryRepository.create(dto);
		return await this.categoryRepository.save(category);
	}

	async update(id: number, dto: UpdateCategoryDto) {
		const category = await this.categoryRepository.findOne({
			where: { id },
		});
		if (!category) {
			throw new NotFoundException('Category not found');
		}
		return await this.categoryRepository.save({ ...category, ...dto });
	}

	async findAll(dto: ListCategoriesDto) {
		const cacheKey = `categories:list:${dto.page || 1}:${dto.limit || 20}`;
		const cached = await this.cache.get(cacheKey);
		if (cached) {
			return cached;
		}
		
		const { page = 1, limit = 20 } = dto;
		const [categories, total] = await this.categoryRepository.findAndCount({
			select: {
				id: true,
				name: true,
				description: true,
			},
			order: {
				createdAt: 'DESC',
			},
			skip: (page - 1) * limit,
			take: limit,
		});
		const response = new PaginatedResponseDto(categories, page, limit, total);
		await this.cache.set(cacheKey, response, 60_000);
		return response;
	}
}