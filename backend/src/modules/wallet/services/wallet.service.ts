import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Wallet } from '@/modules/wallet/entities/wallet.entity';
import { WalletTransaction } from '@/modules/wallet/entities/wallet-transaction.entity';
import { WalletGateway } from '@/modules/wallet/gateways/wallet.gateway';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepo: Repository<Wallet>,
    
    @InjectRepository(WalletTransaction)
    private transactionRepo: Repository<WalletTransaction>,
    
    private dataSource: DataSource,
    private walletGateway: WalletGateway,
  ) {}

  async getWalletByPlayerId(playerId: number) {
    const wallet = await this.walletRepo.findOne({ where: { playerId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    
    return {
      balance: Number(wallet.balance),
      currency: wallet.currency,
      status: wallet.status,
    };
  }

  async deposit(playerId: number, amount: number) {
    return await this.dataSource.transaction(async (manager) => {
      const wallet = await manager
        .createQueryBuilder(Wallet, 'wallet')
        .where('wallet.playerId = :playerId', { playerId })
        .setLock('pessimistic_write') // FOR UPDATE
        .getOne();

      if (!wallet) throw new NotFoundException('Wallet not found');
      if (wallet.status !== 'active') throw new BadRequestException('Wallet is not active');
      if (amount <= 0) throw new BadRequestException('Amount must be greater than 0');

      const balanceBefore = Number(wallet.balance);
      wallet.balance = balanceBefore + amount;
      await manager.save(wallet);

      const transaction = manager.create(WalletTransaction, {
        walletId: wallet.id,
        amount,
        balanceBefore,
        balanceAfter: wallet.balance,
        type: 'deposit',
        description: `Deposit $${amount}`,
        status: 'completed',
      });
      const savedTransaction = await manager.save(transaction);

      setImmediate(() => {
        this.walletGateway.emitWalletUpdate(playerId, {
          balance: Number(wallet.balance),
          currency: wallet.currency,
          timestamp: new Date(),
        });

        this.walletGateway.emitTransactionNotification(playerId, {
          id: savedTransaction.id,
          type: 'deposit',
          amount: Number(savedTransaction.amount),
          balanceAfter: Number(savedTransaction.balanceAfter),
          description: savedTransaction.description,
          timestamp: savedTransaction.createdAt,
        });
      });

      return {
        id: savedTransaction.id,
        amount: Number(savedTransaction.amount),
        balanceAfter: Number(savedTransaction.balanceAfter),
        type: savedTransaction.type,
        status: savedTransaction.status,
      };
    });
  }

  async purchase(playerId: number, gameId: string, price: number) {
    return await this.dataSource.transaction(async (manager) => {
      const wallet = await manager
        .createQueryBuilder(Wallet, 'wallet')
        .where('wallet.playerId = :playerId', { playerId })
        .setLock('pessimistic_write') // FOR UPDATE
        .getOne();

      if (!wallet) throw new NotFoundException('Wallet not found');
      if (wallet.status !== 'active') throw new BadRequestException('Wallet is not active');
      
      const balanceBefore = Number(wallet.balance);
      if (balanceBefore < price) throw new BadRequestException('Insufficient funds');

      wallet.balance = balanceBefore - price;
      await manager.save(wallet);

      const transaction = manager.create(WalletTransaction, {
        walletId: wallet.id,
        amount: -price,
        balanceBefore,
        balanceAfter: wallet.balance,
        type: 'purchase',
        description: `Purchase game`,
        referenceId: gameId,
        status: 'completed',
      });
      const savedTransaction = await manager.save(transaction);

      setImmediate(() => {
        this.walletGateway.emitWalletUpdate(playerId, {
          balance: Number(wallet.balance),
          currency: wallet.currency,
          timestamp: new Date(),
        });

        this.walletGateway.emitTransactionNotification(playerId, {
          id: savedTransaction.id,
          type: 'purchase',
          amount: Number(savedTransaction.amount),
          balanceAfter: Number(savedTransaction.balanceAfter),
          description: savedTransaction.description,
          timestamp: savedTransaction.createdAt,
        });
      });

      return {
        id: savedTransaction.id,
        amount: Number(savedTransaction.amount),
        balanceAfter: Number(savedTransaction.balanceAfter),
        type: savedTransaction.type,
        referenceId: savedTransaction.referenceId,
        status: savedTransaction.status,
      };
    });
  }

  async getTransactionHistory(playerId: number, limit = 50) {
    const wallet = await this.walletRepo.findOne({ where: { playerId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    
    const transactions = await this.transactionRepo.find({
      where: { walletId: wallet.id },
      order: { createdAt: 'DESC' },
      take: limit,
    });
    
    return transactions.map(tx => ({
      id: tx.id,
      amount: Number(tx.amount),
      balanceBefore: Number(tx.balanceBefore),
      balanceAfter: Number(tx.balanceAfter),
      type: tx.type,
      description: tx.description,
      referenceId: tx.referenceId,
      status: tx.status,
      createdAt: tx.createdAt,
    }));
  }
}