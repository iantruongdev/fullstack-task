
export const apiUrl = (path: string): string => {
	return `${import.meta.env.VITE_API_BASE_URL}${path}`
}

export const buildQuery = <T extends Record<string, any>>(params: Partial<T>) => {
	const searchParams = new URLSearchParams()
	Object.entries(params).forEach(([key, value]) => {
		if (value !== undefined && value !== '') {
			searchParams.set(key, String(value))
		}
	})
	return searchParams.toString() ? `?${searchParams.toString()}` : ''
}

export const buildPayload = <T extends Record<string, any>>(payload: Partial<T>) => {
	const result: Record<string, any> = {}
	Object.entries(payload).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== '') {
			result[key] = value
		}
	})
	return result
}

export const buildHeaders = (headers: Record<string, string> = {}) => {
	return {
		'Content-Type': 'application/json',
		...headers,
	}
}