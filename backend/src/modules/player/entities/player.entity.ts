import { Wallet } from '@/modules/wallet/entities/wallet.entity';
import { Column, CreateDateColumn, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('player')
export class Player {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ length: 64 })
	username: string;

	@Column({ length: 255, unique: true })
	email: string;

	@OneToOne(() => Wallet, wallet => wallet.player, { cascade: true })
	wallet: Wallet;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}