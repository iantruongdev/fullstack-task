export interface WalletUpdatePayload {
	balance: number;
	currency: string;
	timestamp: Date;
}

export interface TransactionNotificationPayload {
	id: number;
	type: string;
	amount: number;
	balanceAfter: number;
	description?: string;
	timestamp: Date;
}
