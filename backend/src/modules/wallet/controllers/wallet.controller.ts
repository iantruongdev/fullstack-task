import { 
	Controller, 
	Post, 
	Get, 
	Body, 
	UseGuards, 
	Request,
	Query,
	ParseIntPipe,
} from '@nestjs/common';
import { ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { WalletService } from '../services/wallet.service';
import { DepositDto } from '@/modules/wallet/dtos/deposit.dto';
import { PurchaseDto } from '@/modules/wallet/dtos/purchase.dto';

@ApiTags('Wallet')
@Controller('wallet')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
export class WalletController {
	constructor(private readonly walletService: WalletService) {}

	@Get()
	@ApiOperation({ summary: 'Get wallet balance' })
	async getWallet(@Request() req) {
		const playerId = req.user.id || req.user.playerId;
		return this.walletService.getWalletByPlayerId(playerId);
	}

	@Post('deposit')
	@ApiOperation({ summary: 'Deposit funds to wallet' })
	async deposit(@Request() req, @Body() depositDto: DepositDto) {
		const playerId = req.user.id || req.user.playerId;
		return this.walletService.deposit(playerId, depositDto.amount);
	}

	@Post('purchase')
	@ApiOperation({ summary: 'Purchase a game' })
	async purchase(@Request() req, @Body() purchaseDto: PurchaseDto) {
		const playerId = req.user.id || req.user.playerId;
		return this.walletService.purchase(
			playerId,
			purchaseDto.gameId,
			purchaseDto.price,
		);
	}

	@Get('transactions')
	@ApiOperation({ summary: 'Get transaction history' })
	async getTransactions(
		@Request() req,
		@Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
	) {
		const playerId = req.user.id || req.user.playerId;
		return this.walletService.getTransactionHistory(playerId, limit || 50);
	}
}