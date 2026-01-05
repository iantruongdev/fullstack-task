import {
	WebSocketGateway,
	WebSocketServer,
	OnGatewayConnection,
	OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { WalletUpdatePayload, TransactionNotificationPayload } from '@/models/wallet';

@WebSocketGateway({
	cors: {
		origin: process.env.FRONTEND_URL || 'http://localhost:5173',
		credentials: true,
	},
	namespace: '/wallet',
})
export class WalletGateway implements OnGatewayConnection, OnGatewayDisconnect {
	@WebSocketServer()
	server: Server;

	private readonly logger = new Logger(WalletGateway.name);

	constructor(
		private jwtService: JwtService,
		private configService: ConfigService,
	) {}

	async handleConnection(client: Socket) {
		try {
			const token = client.handshake.auth.token || 
						  client.handshake.headers.authorization?.split(' ')[1];
			
			if (!token) {
				this.logger.warn('Client connection rejected: No token');
				client.disconnect();
				return;
			}

			const payload = await this.jwtService.verifyAsync(token, {
				secret: this.configService.get('JWT_ACCESS_SECRET'),
			});
			const playerId = payload.id || payload.playerId;

			client.data.playerId = playerId;
			client.join(`player:${playerId}`);

			this.logger.log(`Client ${client.id} connected for player ${playerId}`);
		} catch (error) {
			this.logger.error('Connection authentication failed', error);
			client.disconnect();
		}
	}

	handleDisconnect(client: Socket) {
		const playerId = client.data.playerId;
		if (playerId) {
			this.logger.log(`Client ${client.id} disconnected for player ${playerId}`);
		}
	}

	emitWalletUpdate(playerId: number, data: WalletUpdatePayload) {
		this.server.to(`player:${playerId}`).emit('wallet:updated', data);
		this.logger.debug(`Wallet update emitted to player ${playerId}`, data);
	}

	emitTransactionNotification(playerId: number, data: TransactionNotificationPayload) {
		this.server.to(`player:${playerId}`).emit('wallet:transaction', data);
		this.logger.debug(`Transaction notification sent to player ${playerId}`, data);
	}
}