import { useWalletStore } from '@/stores/wallet'
import { apiUrl } from '@/utils/api'
import { useFetch } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { useAuth } from './useAuth'
import { io } from 'socket.io-client'
import type { TWalletStatus } from '@/models/wallet'

export const useWallet = () => {
	const walletStore = useWalletStore()
	const { accessToken, isAuthenticated } = useAuth()
	const {
		balance,
		currency,
		showDepositModal,
		recentTransactions,
		isLoadingBalance,
		isLoadingDeposit,
		isLoadingBuyGame,
		isLoadingTransactions,
		isWsConnected,
		socket,
	} = storeToRefs(walletStore)

	const connectWallet = () => {
		if (!isAuthenticated.value || isWsConnected.value) {
			return
		}

		socket.value = io(`${import.meta.env.VITE_WS_BASE_URL}/wallet`, {
			auth: {
				token: accessToken.value,
			},
			transports: ['websocket', 'polling'],
		})

		socket.value?.on('connect', () => {
			isWsConnected.value = true
		})

		socket.value?.on('disconnect', () => {
			isWsConnected.value = false
		})

		socket.value?.on('wallet:updated', (data: any) => {
			balance.value = data.balance
			currency.value = data.currency
		})

		socket.value?.on('wallet:transaction', (data: any) => {
			recentTransactions.value.unshift(data)
			if (recentTransactions.value.length > 10) {
				recentTransactions.value.pop()
			}
		})

		socket.value?.on('connect_error', (error) => {
			console.log('🚀 ~ connectWallet ~ error:', error)
		})
	}

	const disconnectWallet = () => {
		if (socket) {
			socket.value?.disconnect()
			socket.value = null
			isWsConnected.value = false
		}
	}

	const fetchBalance = async () => {
		if (!isAuthenticated.value) {
			return
		}

		try {
			isLoadingBalance.value = true
			const response = await useFetch(apiUrl('/wallet'), {
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${accessToken.value}`,
				},
			})
				.get()
				.json<{ balance: number; currency: string; status: TWalletStatus }>()

			if (response.data.value) {
				balance.value = response.data.value.balance
				currency.value = response.data.value.currency
			}
		} catch (error) {
			console.error('Failed to fetch balance:', error)
		} finally {
			isLoadingBalance.value = false
		}
	}

	const deposit = async (amount: number) => {
		if (!isAuthenticated.value) {
			return
		}

		try {
			isLoadingDeposit.value = true
			const response = await useFetch(apiUrl('/wallet/deposit'), {
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${accessToken.value}`,
				},
			})
				.post({ amount })
				.json<{ success: boolean }>()

			if (response.error.value) {
				throw new Error(response.error.value.message)
			}

			return true
		} catch (error) {
			console.error('Deposit failed:', error)
			return false
		} finally {
			isLoadingDeposit.value = false
		}
	}

	const buyGame = async (gameId: string, price: number) => {
		if (!accessToken.value) return false

		try {
			isLoadingBuyGame.value = true
			const { data, error } = await useFetch(apiUrl('/wallet/purchase'), {
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${accessToken.value}`,
				},
			})
				.post({ gameId, price })
				.json<{ id: string }>()

			if (error.value) {
				throw new Error(error.value.message)
			}

			return !!data.value?.id
		} catch (error) {
			return false
		} finally {
			isLoadingBuyGame.value = false
		}
	}

	const fetchTransactions = async (limit = 50) => {
		if (!accessToken.value) return

		try {
			isLoadingTransactions.value = true
			const response = await useFetch(apiUrl(`/wallet/transactions?limit=${limit}`), {
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${accessToken.value}`,
				},
			})
				.get()
				.json<{ transactions: any[] }>()

			if (response.data.value) {
				recentTransactions.value = response.data.value.transactions
			}
		} catch (error) {
			console.error('Failed to fetch transactions:', error)
		} finally {
			isLoadingTransactions.value = false
		}
	}

	return {
		balance,
		currency,
		showDepositModal,
		isWsConnected,
		isLoadingBalance,
		isLoadingDeposit,
		isLoadingBuyGame,
		isLoadingTransactions,
		recentTransactions,
		deposit,
		buyGame,
		fetchBalance,
		fetchTransactions,
		connectWallet,
		disconnectWallet,
	}
}
