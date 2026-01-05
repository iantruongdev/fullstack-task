<template>
	<Modal :open="showDepositModal" title="Deposit Funds" overlay @close="handleClose">
		<template #body>
			<form class="usd-net-c-deposit-modal__form" @submit.prevent="submitDeposit">
				<div class="usd-net-c-deposit-modal__balance">
					<span>Current Balance:</span>
					<strong>${{ balance.toFixed(2) }}</strong>
				</div>

				<Input label="Deposit Amount" v-model="form.amount" type="text"
					placeholder="Enter amount (e.g., 100.00)" :has-error="touched && !!errors.amount"
					error-message="Please enter a valid amount greater than 0" @blur="markTouched" />
			</form>
		</template>
		<template #footer>
			<button type="button" class="usd-net-c-deposit-modal__btn-cancel" @click.stop="handleClose">
				Cancel
			</button>
			<button class="usd-net-c-deposit-modal__btn-submit" :disabled="submitting || !isValid"
				@click.stop="submitDeposit">
				<span v-if="!submitting">Deposit</span>
				<span v-else>Processing…</span>
			</button>
		</template>
	</Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/modal/index.vue'
import Input from '@/components/input.vue'
import { useForm } from '@/composables/useForm'
import { useWallet } from '@/composables/useWallet'

const { showDepositModal, deposit, balance } = useWallet()

const { form, touched, submitting, isValid, errors, markTouched, reset } = useForm<{ amount: string }>(
	{ amount: '' },
	{
		amount: (v: string) => {
			const num = parseFloat(v)
			return !isNaN(num) && num > 0
		},
	}
)

const handleClose = () => {
	showDepositModal.value = false
	reset()
}

const submitDeposit = async () => {
	touched.value = true
	if (!isValid.value || submitting.value) {
		return
	}

	submitting.value = true
	try {
		const amount = parseFloat(form.amount)
		const success = await deposit(amount)

		if (success) {
			alert(`Successfully deposited $${amount.toFixed(2)}! Your new balance will update shortly.`)
			handleClose()
		} else {
			alert('Deposit failed! Please try again.')
		}
	} catch (error) {
		console.error('Deposit error:', error)
		alert('Deposit failed! Please try again.')
	} finally {
		submitting.value = false
	}
}
</script>

<style lang="scss">
.usd-net-c-deposit-modal {
	&__form {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	&__balance {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		background: rgba(var(--p1), 0.1);
		border-radius: 0.8rem;
		font-size: 1.6rem;

		strong {
			color: rgb(var(--p1));
			font-size: 2rem;
		}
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