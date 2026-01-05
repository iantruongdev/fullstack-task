import type { TJwtPayload } from "@/models/auth"
import { useStorage } from "@vueuse/core"
import { defineStore } from "pinia"
import { cookieStorage } from "@/utils/cookie"

export const useAuthStore = defineStore('auth', {
	state: () => ({
		accessToken: useStorage<string | null>('access_token', null, cookieStorage),
		refreshToken: useStorage<string | null>('refresh_token', null, cookieStorage),
		user: useStorage<TJwtPayload | null>('auth_user', null, cookieStorage),
		showLoginModal: false,
	}),
})