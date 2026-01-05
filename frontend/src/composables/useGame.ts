import { useFetch } from "@vueuse/core"
import { watch, computed } from "vue"
import type { IGame } from "@/models/game"
import type { IPaginatedResponse } from "@/models/general"
import { apiUrl, buildQuery, buildHeaders, buildPayload } from "@/utils/api"
import { useDebounceFn } from "@vueuse/core"
import { useGameStore } from "@/stores/game"
import { storeToRefs } from "pinia"
import { useAuth } from "@/composables/useAuth"

export const useGame = () => {
	const gameStore = useGameStore()
	const { accessToken, refresh } = useAuth()

	const { games, meta, query, isLoading, isLoadingMore, showCreateGameModal } = storeToRefs(gameStore)
	const hasMore = computed(() => meta.value.page < meta.value.totalPages)

	const fetchGames = async (page: number, append = false) => {
		if (isLoading.value || isLoadingMore.value) {
			return
		}
		try {
			if (append) {
				isLoadingMore.value = true
			} else {
				isLoading.value = true
			}

			const queryParams = {
				...query.value,
				page,
				limit: meta.value.limit,
			}

			const { data } = await useFetch(apiUrl('/game') + buildQuery(queryParams))
				.get()
				.json<IPaginatedResponse<IGame>>()

			const result = data.value?.result ?? []
			const responseMeta = data.value?.meta ?? {
				total: 0,
				page: 1,
				limit: 10,
				totalPages: 0,
			}

			if (append) {
				games.value = [...games.value, ...result]
			} else {
				games.value = result
			}
			Object.assign(meta, responseMeta)

		} finally {
			isLoading.value = false
			isLoadingMore.value = false
		}
	}

	const createGame = async (payload: IGame) => {
		try {
			const { statusCode } = await useFetch(apiUrl('/game'), {
				headers: buildHeaders({
					Authorization: `Bearer ${accessToken.value}`,
				}),
			}).post(buildPayload(payload)).json<IGame>()
			if (statusCode.value === 401) {
				const newToken = await refresh()
				if (newToken) {
					return await useFetch(apiUrl('/game'), {
						headers: buildHeaders({
							'Authorization': `Bearer ${newToken}`,
						}),
					}).post(payload).json<IGame>()
				}
			}
		} finally {
			await fetchGames(1, false)
		}
	}

	const getGames = async () => {
		await fetchGames(1, false)
	}

	const loadMore = async () => {
		if (hasMore.value && !isLoadingMore.value) {
			await fetchGames(meta.value.page + 1, true)
		}
	}

	const debouncedGetGames = useDebounceFn(getGames, 500)


	return {
		games,
		isLoading,
		isLoadingMore,
		query,
		hasMore,
		meta,
		showCreateGameModal,
		createGame,
		getGames,
		loadMore,
		debouncedGetGames,
	}
}