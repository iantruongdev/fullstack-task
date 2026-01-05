import { Module } from '@nestjs/common';
import { CategoryService } from '@/modules/category/services/category.service';
import { CategoryController } from '@/modules/category/controllers/category.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '@/modules/category/entities/category.entity';
import { CacheModule } from '@nestjs/cache-manager';
import { AuthModule } from '@/modules/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category]),
    CacheModule.register(),
    AuthModule
  ],
  controllers: [CategoryController],
  providers: [CategoryService],
  exports: [CategoryService],
})
export class CategoryModule { }