import Cookies from 'js-cookie'

export const cookieStorage = {
	getItem: (key: string) => Cookies.get(key) ?? null,
	setItem: (key: string, value: string) => {
		Cookies.set(key, value, { 
			expires: 7, 
			sameSite: 'strict',
			secure: import.meta.env.PROD,
			path: '/',
		})
	},
	removeItem: (key: string) => Cookies.remove(key, { path: '/' }),
}