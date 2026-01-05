import type { ICategory } from '@/models/category'
import type { IPaginatedResponse } from '@/models/general'
import { apiUrl } from '@/utils/api'
import { onMounted, ref } from 'vue'
import { useFetch } from '@vueuse/core'
import { useCategoryStore } from '@/stores/category'
import { storeToRefs } from 'pinia'

export const useCategory = () => {
	const categoryStore = useCategoryStore()
	const { categories, isLoading } = storeToRefs(categoryStore)

	const getCategories = async (): Promise<void> => {
		if (isLoading.value) {
			return
		}
		try {
			isLoading.value = true
			const { data } = await useFetch(apiUrl('/category')).get().json<IPaginatedResponse<ICategory>>()
			categories.value = data.value?.result ?? []
		} finally {
			isLoading.value = false
		}
	}

	onMounted(() => {
		getCategories()
	})

	return {
		categories,
		isLoading,
	}
}