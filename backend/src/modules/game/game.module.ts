import { Module } from '@nestjs/common';
import { GameController } from '@/modules/game/controllers/game.controller';
import { GameService } from '@/modules/game/services/game.service';
import { Game } from '@/modules/game/entities/game.entity';
import { Category } from '@/modules/category/entities/category.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { AuthModule } from '@/modules/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Game, Category]),
    CacheModule.register(),
    AuthModule
  ],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule { }