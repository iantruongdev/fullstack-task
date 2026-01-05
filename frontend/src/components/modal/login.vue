<template>
	<Modal :open="showLoginModal" title="Login Required" overlay @close="handleClose">
		<template #body>
			<form class="usd-net-c-login-modal__form" @submit.prevent="submitLogin">
				<Input
					label="User Name"
					v-model="form.name"
					type="text"
					placeholder="Enter your user name"
					:has-error="touched && !!errors.name"
					error-message="Please enter at least 2 characters."
					@blur="markTouched"
				/>
				<Input
					label="Email"
					v-model="form.email"
					type="email"
					placeholder="your@email.com"
					:has-error="touched && !!errors.email"
					error-message="Please enter a valid email."
					@blur="markTouched"
				/>
			</form>
		</template>
		<template #footer>
			<button type="button" class="usd-net-c-login-modal__btn-cancel" @click.stop="handleClose">Cancel</button>
			<button class="usd-net-c-login-modal__btn-submit" :disabled="submitting || !isValid" @click.stop="submitLogin">
				<span v-if="!submitting">Login</span>
				<span v-else>Logging in…</span>
			</button>
		</template>
	</Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/modal/index.vue'
import Input from '@/components/input.vue'
import { useForm } from '@/composables/useForm'
import { useAuth } from '@/composables/useAuth'
const { login, showLoginModal } = useAuth()

const { form, touched, submitting, isValid, errors, markTouched, reset } = useForm<{ name: string; email: string }>(
	{ name: '', email: '' },
	{
		name: (v: string) => v.trim().length >= 2,
		email: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
	}
)

const handleClose = () => {
	showLoginModal.value = false
	reset()
}

const submitLogin = async () => {
	touched.value = true
	if (!isValid.value || submitting.value) return
	submitting.value = true
	try {
		await login({ email: form.email, name: form.name })
		handleClose()
	} catch {
		alert('Login failed!')
	} finally {
		submitting.value = false
	}
}
</script>

<style lang="scss">
.usd-net-c-login-modal {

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