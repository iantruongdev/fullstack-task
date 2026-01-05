import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction } from './entities/wallet-transaction.entity';
import { WalletService } from './services/wallet.service';
import { WalletController } from './controllers/wallet.controller';
import { WalletGateway } from './gateways/wallet.gateway';
import { AuthModule } from '../auth/auth.module';

@Module({
	imports: [
		TypeOrmModule.forFeature([Wallet, WalletTransaction]),
		AuthModule, // For JWT strategy
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (config: ConfigService) => ({
				secret: config.get('JWT_ACCESS_SECRET'),
				signOptions: { expiresIn: '1d' },
			}),
		}),
		ConfigModule,
	],
	controllers: [WalletController],
	providers: [WalletService, WalletGateway],
	exports: [WalletService, WalletGateway],
})
export class WalletModule {}