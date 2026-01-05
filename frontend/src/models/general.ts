export interface IPaginatedResponse<T> {
	result: T[]
	meta: { total: number; page: number; limit: number; totalPages: number }
}

export type TSize = 'xs' | 'sm' | 'md' | 'lg'