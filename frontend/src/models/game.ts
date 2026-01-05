export interface IGame {
	id: string
	name: string
	description: string
	categoryId: string
	imageUrl: string
	releaseDate: string
	publisher: string
	price: number
 }

export interface IGameQuery {
	categoryId: string
	search: string
	publisher: string
	releaseDate: string
}

export interface IGameCreate {
	name: string
	description: string
	categoryId: string
	imageUrl: string
	releaseDate: string
	publisher: string
	price: number
}