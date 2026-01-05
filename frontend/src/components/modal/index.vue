<template>
	<div v-if="open" :class="['usd-net-c-modal', { 'usd-net-c-modal--overlay': overlay }]" @click.self="close">
		<div class="usd-net-c-modal__card" role="dialog" aria-modal="true" ref="cardRef">
			<!-- Header -->
			<header class="usd-net-c-modal__header" v-if="title || showClose">
				<h3 v-if="title" id="modal-title">{{ title }}</h3>
				<button v-if="showClose" class="usd-net-c-modal__close" type="button" aria-label="Close"
					@click.stop="close">
					<i class="ti ti-x"></i>
				</button>
			</header>

			<!-- Body slot -->
			<section class="usd-net-c-modal__body">
				<slot name="body" />
			</section>

			<!-- Footer slot -->
			<footer v-if="$slots.footer" class="usd-net-c-modal__footer">
				<slot name="footer" />
			</footer>
		</div>
	</div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const props = withDefaults(
	defineProps<{
		open: boolean
		title?: string
		showClose?: boolean
		overlay?: boolean
	}>(),
	{ title: '', showClose: true, overlay: false }
)

const emit = defineEmits<{ (e: 'close'): void }>()
const close = () => emit('close')

const cardRef = ref<HTMLElement | null>(null)
// Autofocus modal card
watch(
	() => props.open,
	(val) => {
		if (val) {
			nextTick(() => cardRef.value?.focus?.())
		}
	}
)
</script>

<style lang="scss">
.usd-net-c-modal {
	position: fixed;
	inset: 0;
	background: rgba(var(--n0), 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 1.6rem;
	z-index: 1000;

	&.usd-net-c-modal--overlay {
		position: fixed;
		inset: 0;
		background: rgba(var(--n0), 0.9);
		backdrop-filter: blur(2px);
		@include alignJustifyCenter;
		z-index: 1000;
		height: 100%;
		width: 100%;
	}

	&__card {
		background: rgb(var(--n4));
		border: 1px solid rgb(var(--n3));
		border-radius: 1.2rem;
		width: 100%;
		max-width: 38rem;
		padding: 1.6rem;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
		outline: none;
	}

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;

		h3 {
			margin: 0;
			font-size: 1.8rem;
			color: var(--n1);
		}
	}

	&__close {
		background: none;
		border: none;
		cursor: pointer;
		font-size: 1.6rem;
		color: rgb(var(--n1));
	}

	&__body {
		margin: 2rem 0;
	}

	&__footer {
		display: flex;
		justify-content: flex-end;
		gap: 1rem;
	}
}
</style>