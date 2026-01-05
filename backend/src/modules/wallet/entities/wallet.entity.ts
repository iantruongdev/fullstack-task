import { Column, CreateDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Player } from '@/modules/player/entities/player.entity';
import { WalletTransaction } from '@/modules/wallet/entities/wallet-transaction.entity';

@Entity('wallet')
export class Wallet {
	@PrimaryGeneratedColumn()
	id: number;

	@OneToOne(() => Player, player => player.wallet)
	@JoinColumn({ name: 'playerId' })
	player: Player;

	@Column({ type: 'int' })
	playerId: number;

	@Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
	balance: number;

	@Column({ length: 3, default: 'USD' })
	currency: string;

	@Column({ default: 'active' })
	status: 'active' | 'locked' | 'suspended';

	@OneToMany(() => WalletTransaction, transaction => transaction.wallet)
	transactions: WalletTransaction[];

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}