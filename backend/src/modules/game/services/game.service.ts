import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Game } from '@/modules/game/entities/game.entity';
import { Category } from '@/modules/category/entities/category.entity';
import { Repository } from 'typeorm';
import { ListGamesDto } from '@/modules/game/dtos/list-game.dto';
import { CreateGameDto } from '@/modules/game/dtos/create-game.dto';
import { UpdateGameDto } from '@/modules/game/dtos/update-game.dto';
import { CreateCategoryDto } from '@/modules/category/dtos/create-category.dto';
import { UpdateCategoryDto } from '@/modules/category/dtos/update-category.dto';
import { PaginatedResponseDto } from '@/common/dtos/pagination-response.dto';

@Injectable()
export class GameService {

  constructor(
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,

    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,

    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
  ) {}

  async create(dto: CreateGameDto) {
    const { categoryId, ...gameData } = dto;

    const category = await this.categoryRepo.findOne({
      where: {
        id: categoryId,
      },
    })
    if (!category) {
      throw new NotFoundException('Category not found')
    };

    const game = this.gameRepo.create({
      ...gameData,
      category,
    });
    const saved =  await this.gameRepo.save(game);
    
    await this.cache.clear();
    return saved;
  }

  async update(id: number, dto: UpdateGameDto) {
    
    const game = await this.gameRepo.findOne({
      where: {
        id,
      },
    })
    if (!game) {
      throw new NotFoundException('Game not found')
    };

    const { categoryId, ...gameData } = dto;

    if(categoryId) {
      const category = await this.categoryRepo.findOne({
        where: {
          id: categoryId,
        },
      })
      if (!category) {
        throw new NotFoundException('Invalid category ID')
      }
    }

    const saved = await this.gameRepo.save({
      ...game,
      ...gameData,
    });

    await this.cache.clear();
    return saved;
  }

  async findAll(dto: ListGamesDto) {

    const cacheKey = `games:list:${JSON.stringify(dto)}`;

    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const { page = 1, limit = 10, search, publisher, releaseDate, categoryId, priceOrder } = dto;

    const qb =  this.gameRepo.createQueryBuilder('game');
    qb.select(['game.id', 'game.name', 'game.price', 'game.description', 'game.releaseDate', 'game.publisher']);

    if(categoryId) {
      qb.andWhere('game.categoryId = :categoryId', { categoryId });
    }
    
    if(search) {
      qb.andWhere('game.name LIKE :search', { search: `%${search}%` });
    }

    if(publisher) {
      qb.andWhere('game.publisher LIKE :publisher', { publisher: `%${publisher}%` });
    }
    
    if(releaseDate) {
      qb.andWhere('game.releaseDate >= :releaseDate', { releaseDate: new Date(releaseDate) });
    }

    if(priceOrder) {
      qb.orderBy('game.price', priceOrder);
    }

    qb.orderBy('game.createdAt', 'DESC').skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return new PaginatedResponseDto(items, page, limit, total);
  }
}