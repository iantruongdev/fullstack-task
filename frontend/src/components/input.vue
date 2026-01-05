<template>
	<div class="usd-net-c-input">
		<label v-if="label" class="usd-net-c-input__label" :class="{ 'required': required }">
			{{ label }}
		</label>
		<div class="usd-net-c-input__wrapper" :class="{ 'has-error': hasError }">
			<input class="usd-net-c-input__value" :type="type" :id="`input-${label}`"
				:placeholder="placeholder || label" :value="modelValue" @input="handleInput" @blur="$emit('blur')" />
		</div>
		<span v-if="hasError && errorMessage" class="usd-net-c-input__error">
			{{ errorMessage }}
		</span>
	</div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
	label?: string
	required?: boolean
	modelValue: string | number | boolean | Date
	type?: string
	icon?: string
	placeholder?: string
	hasError?: boolean
	errorMessage?: string
}>(), {
	type: 'text',
	hasError: false,
})

const emit = defineEmits<{
	(e: 'update:modelValue', value: string): void
	(e: 'blur'): void
}>()

const handleInput = (e: Event) => {
	emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>

<style lang="scss">
.usd-net-c-input {
	display: flex;
	flex-direction: column;
	gap: 0.4rem;
	width: 100%;

	&__label {
		color: rgb(var(--n1));
		font-size: 1.4rem;
		font-weight: 500;

		&.required::after {
			content: '*';
			color: #ff6b6b;
			font-size: 1.2rem;
			margin-left: 0.2rem;
		}
	}

	&__wrapper {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		border: 1px solid rgba(var(--n1), .2);
		background: rgba(var(--n0), .4);
		padding: 1rem;
		border-radius: 1.2rem;
		transition: 0.3s;
		outline: none;

		&:focus-within {
			border: 1px solid rgb(var(--p1));
		}

		&.has-error {
			border-color: #ff6b6b;
			box-shadow: 0 0 0 0.2rem rgba(255, 107, 107, 0.2);
		}
	}

	&__value {
		font-size: 1.6rem;
		font-weight: 500;
		border: none !important;
		background: transparent !important;
		outline: none !important;
		width: 100%;
		height: 100%;
		color: rgb(var(--n1));

		&::placeholder {
			color: rgba(var(--n1), .6);
		}
	}

	&__error {
		color: #ff6b6b;
		font-size: 1.2rem;
	}
}
</style>