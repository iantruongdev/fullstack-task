export type TWalletStatus = 'active' | 'locked' | 'suspended'
export type TWalletTransactionType = 'deposit' | 'purchase' | 'win' | 'refund'
export type TWalletTransactionStatus = 'pending' | 'completed' | 'failed'

export interface IWallet {
	balance: number
	currency: string
	status: TWalletStatus
}

export interface IWalletTransaction {
	id: number
	type: TWalletTransactionType
	amount: number
	balanceBefore: number
	balanceAfter: number
	description?: string
	referenceId?: string
	status: TWalletTransactionStatus
	createdAt: Date
}

export interface IWalletUpdatePayload {
	balance: number
	currency: string
	timestamp: Date
}

export interface ITransactionNotificationPayload {
	id: number
	type: string
	amount: number
	balanceAfter: number
	description?: string
	timestamp: Date
}