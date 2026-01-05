import { defineStore } from 'pinia'
import type { IGame, IGameQuery } from '@/models/game'

export const useGameStore = defineStore('game', {
	state: () => ({
		games: [] as IGame[],
		meta: {
			total: 0,
			page: 1,
			limit: 10,
			totalPages: 0,
		},
		query: {
			categoryId: '',
			search: '',
			publisher: '',
			releaseDate: '',
		} as IGameQuery,
		isLoading: false,
		isLoadingMore: false,
		showCreateGameModal: false,
	}),
})