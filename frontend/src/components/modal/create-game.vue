<template>
	<Modal :open="showCreateGameModal" title="Create New Game" overlay @close="handleClose">
		<template #body>
			<form class="usd-net-c-create-game-modal__form" @submit.prevent="submitCreateGame">
				<Input v-model="form.name" label="Name" type="text" :has-error="!!errors.name"
					error-message="Name must be at least 2 characters" required />
				<Input v-model="form.description" label="Description" type="text" :has-error="!!errors.description"
					error-message="Description must be at least 2 characters" required />
				<Input v-model="form.categoryId" label="Category ID" type="text" :has-error="!!errors.categoryId"
					error-message="Category ID must be a valid number" required />
				<Input v-model="form.imageUrl" label="Image URL" type="text" />
				<Input v-model="form.releaseDate" label="Release Date" type="date" :has-error="!!errors.releaseDate"
					error-message="Please select a valid date" required />
				<Input v-model="form.publisher" label="Publisher" type="text" :has-error="!!errors.publisher"
					error-message="Publisher must be at least 3 characters" required />
				<Input v-model="form.price" label="Price" type="text" :has-error="!!errors.price"
					error-message="Price must be a valid number (greater than 0)" required />
			</form>
		</template>
		<template #footer>
			<button type="button" class="usd-net-c-login-modal__btn-cancel" @click.stop="handleClose">
				Cancel
			</button>
			<button class="usd-net-c-login-modal__btn-submit" :disabled="submitting || !isValid"
				@click.stop="submitCreateGame">
				<span v-if="!submitting">Create Game</span>
				<span v-else>Creating game…</span>
			</button>
		</template>
	</Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/modal/index.vue'
import Input from '@/components/input.vue'
import { useForm } from '@/composables/useForm'
import { useAuth } from '@/composables/useAuth'
import { useGame } from '@/composables/useGame'
import type { IGame, IGameCreate } from '@/models/game'
import { useCategory } from '@/composables/useCategory'


const { showCreateGameModal, createGame } = useGame()
const { isAuthenticated } = useAuth()
const { categories } = useCategory()

const { form, submitting, isValid, errors, reset } = useForm<IGameCreate>(
	{
		name: '',
		description: '',
		categoryId: '',
		imageUrl: '',
		releaseDate: new Date().toISOString().split('T')[0] ?? '',
		publisher: '',
		price: 1,
	},
	{
		name: (v: string) => v.trim().length >= 2,
		description: (v: string) => v.trim().length >= 2,
		categoryId: (v: string) => {
			return v !== '' && categories.value.some(cat => cat.id.toString() === v)
		},
		imageUrl: (v: string) => {
			if (!v || v.trim() === '') return true
			return /^https?:\/\/.+\..+/.test(v)
		},
		releaseDate: (v: string) => new Date(v).toString() !== 'Invalid Date',
		publisher: (v: string) => v.trim().length >= 3,
		price: (v: number | string) => {
			const num = typeof v === 'string' ? parseFloat(v) : v
			return !isNaN(num) && num >= 1
		},
	},
)

const handleClose = () => {
	showCreateGameModal.value = false
	reset()
}

const submitCreateGame = async () => {
	if (!isValid.value || submitting.value || !isAuthenticated.value) {
		return
	}
	submitting.value = true
	try {
		await createGame(form as IGame)
		handleClose()
	} catch {
		alert('Failed to create game!')
	} finally {
		submitting.value = false
	}
}
</script>

<style lang="scss">
.usd-net-c-create-game-modal {
	i {
		transition: all 0.5s ease;
	}

	&:not(.disabled):hover {
		background: rgb(var(--p1));

		i {
			transform: rotate(-45deg);
		}
	}

	&.disabled {
		opacity: 0.6;
		cursor: not-allowed;
		pointer-events: none;
	}

	// form styles
	&__form {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	&__btn-cancel {
		position: relative;
		@include buttonSlideRight(rgba(var(--n3), 0.5), rgba(var(--n3), 1));
		background: rgba(var(--n3), 0.5);
		color: rgb(var(--n1));
		border: none;
		border-radius: 2.5rem;
		height: 3.6rem;
		padding: 0 1.5rem;
		cursor: pointer;
	}

	&__btn-submit {
		position: relative;
		@include buttonSlideRight(rgba(var(--p1), 0.5), rgba(var(--p1), 1));
		background: rgba(var(--p1), 0.5);
		color: rgb(var(--n1));
		border: none;
		border-radius: 2.5rem;
		height: 3.6rem;
		padding: 0 1.5rem;
		cursor: pointer;

		&:disabled {
			opacity: 0.6;
			cursor: not-allowed;
		}
	}
}
</style>