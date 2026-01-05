import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Category } from '@/modules/category/entities/category.entity';

@Entity('game')
@Index('idx_game_name', ['name'])
@Index('idx_game_publisher', ['publisher'])
@Index('idx_game_release_date', ['releaseDate'])
@Index('idx_game_category_id', ['categoryId'])
@Index('idx_game_price', ['price'])
export class Game {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  price: number;

  @Column({nullable: true})
  imageUrl: string;

  @Column()
  releaseDate: Date;

  @Column()
  publisher: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Category, category => category.games, { eager: true })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ type: 'int' })
  categoryId: number;
}