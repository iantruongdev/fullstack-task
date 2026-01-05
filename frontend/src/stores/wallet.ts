import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Socket } from 'socket.io-client'
import type { IWalletTransaction } from '@/models/wallet'

export const useWalletStore = defineStore('wallet',  {
	state: () => ({
		balance: 0,
		currency: 'USD',
		showDepositModal: false,
		status: 'active',
		isWsConnected: false,
		socket: null as Socket | null,
		recentTransactions: [] as IWalletTransaction[],
		isLoadingBalance: false,
		isLoadingDeposit: false,
		isLoadingBuyGame: false,
		isLoadingTransactions: false,
		
	}),
})