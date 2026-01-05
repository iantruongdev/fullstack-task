import { defineStore } from 'pinia'
import type { ICategory } from '@/models/category'

export const useCategoryStore = defineStore('category',  {
	state: () => ({
		categories: [] as ICategory[],
		isLoading: false,
	}),
	
})