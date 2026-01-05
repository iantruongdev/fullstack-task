import { apiUrl } from '@/utils/api'
import type { ILoginRequest, ILoginResponse, IRefreshResponse } from '@/models/auth'
import { useFetch } from '@vueuse/core'
import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

export const useAuth = () => {
	const authStore = useAuthStore()
	const { accessToken, refreshToken, user, showLoginModal } = storeToRefs(authStore)
	const isAuthenticated = computed(() => !!authStore.accessToken)

	const login = async (payload: ILoginRequest) => {
	  const { data } = await useFetch(apiUrl('/auth/login')).post(payload).json<ILoginResponse>()
	  accessToken.value = data.value?.accessToken
	  refreshToken.value = data.value?.refreshToken
	  user.value = data.value?.user as any
	}	
  
	const refresh = async () => {
	  if (!authStore.refreshToken) return null
	  try {
		const { data } = await useFetch<IRefreshResponse>(apiUrl('/auth/refresh')).post({ refreshToken: authStore.refreshToken }).json()
		accessToken.value = data.value?.accessToken
		refreshToken.value = data.value?.refreshToken
		user.value = data.value?.user as any
		return data.value?.accessToken
	  } catch {
		logout()
		return null
	  }
	}
  
	const logout = () => {
	  accessToken.value = null
	  refreshToken.value = null
	  user.value = null
	}
	return { accessToken, isAuthenticated, user, showLoginModal, login, refresh, logout }
  }