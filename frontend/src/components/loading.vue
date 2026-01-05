<template>
	<div v-if="overlay" class="usd-net-c-loading__overlay" role="status" aria-live="polite">
		<div class="usd-net-c-loading">
			<div class="usd-net-c-loading__spinner" :style="{'--size': size}" />
			<div v-if="text" class="usd-net-c-loading__text">{{ text }}</div>
		</div>
	</div>
	<div v-else class="usd-net-c-loading" role="status" aria-live="polite">
		<div class="usd-net-c-loading__spinner" :style="{'--size': size}" />
		<div v-if="text" class="usd-net-c-loading__text">{{ text }}</div>
	</div>
</template>

<script setup lang="ts">
import type { TSize } from '@/models/general'

const props = withDefaults(defineProps<{
	overlay?: boolean
	text?: string
	size?: TSize
}>(), {
	show: true,
	overlay: false,
	text: '',
	size: 'md',
})
</script>

<style lang="scss" scoped>
.usd-net-c-loading__overlay {
	position: fixed;
	inset: 0;
	background: rgba(var(--n0), .4);
	backdrop-filter: blur(2px);
	@include alignJustifyCenter;
	z-index: 1000;
}

.usd-net-c-loading {
	@include alignJustifyCenter;
	flex-direction: column;
	gap: .8rem;

	&__text {
		color: rgb(var(--n6));
		font-size: 1.4rem;
	}

	&__spinner {
		border: .3rem solid rgba(var(--n6), .25);
		border-top-color: rgb(var(--p1));
		border-radius: 50%;
		animation: es-spin 0.8s linear infinite;

		&[style*="--size: xs"] {
			width: 2rem;
			height: 2rem;
		}

		&[style*="--size: sm"] {
			width: 5rem;
			height: 5rem;
		}

		&[style*="--size: md"] {
			width: 10rem;
			height: 10rem;
		}

		&[style*="--size: lg"] {
			width: 15rem;
			height: 15rem;
		}
	}
}

@keyframes es-spin {
	to {
		transform: rotate(360deg);
	}
}
</style>