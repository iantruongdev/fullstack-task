import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Wallet } from '@/modules/wallet/entities/wallet.entity';

@Entity('wallet_transaction')
export class WalletTransaction {
	@PrimaryGeneratedColumn()
	id: number;

	@ManyToOne(() => Wallet, wallet => wallet.transactions)
	@JoinColumn({ name: 'walletId' })
	wallet: Wallet;

	@Column({ type: 'int' })
	walletId: number;

	@Column({ type: 'decimal', precision: 10, scale: 2 })
	amount: number;

	@Column({ type: 'decimal', precision: 10, scale: 2 })
	balanceBefore: number;

	@Column({ type: 'decimal', precision: 10, scale: 2 })
	balanceAfter: number;

	@Column()
	type: 'deposit' | 'purchase' | 'win' | 'refund';

	@Column({ nullable: true })
	description: string;

	@Column({ nullable: true })
	referenceId: string; // game ID for purchases

	@Column({ default: 'completed' })
	status: 'pending' | 'completed' | 'failed';

	@CreateDateColumn()
	createdAt: Date;
}