<template>
	<div class="usd-net-c-header-wallet" @click="handleClick">
		<div class="usd-net-c-header-wallet__icon"><i class="ti ti-wallet"></i>
		</div>
		<div class="usd-net-c-header-wallet__text">
			{{ isAuthenticated ? fm(balance) : 'Connect Wallet' }}
		</div>
	</div>
</template>

<script setup lang="ts">
import { fm } from '@/utils/formatter'
import { useWallet } from '@/composables/useWallet'
import { useAuth } from '@/composables/useAuth'

const { balance } = useWallet()
const  { isAuthenticated, showLoginModal } = useAuth()

const handleClick = () => {
	if (!isAuthenticated.value) {
		showLoginModal.value = true
	}
}
</script>

<style lang="scss">
/* Base component */
.usd-net-c-header-wallet {
	height: 5.2rem;
	position: relative;
	flex-shrink: 0;
	@include displayFlex;
	align-items: center;
	@include buttonSlideRight;
	border-radius: 3rem;
	padding: 0.5rem 2rem 0.5rem 0.5rem;
	gap: 1rem;
	cursor: pointer;

	@include mobile {
		padding: 0.5rem;
		background: rgb(var(--p1));
	}

	&__icon {
		font-size: 2.4rem;
		width: 4.2rem;
		height: 4.2rem;
		border-radius: 50%;
		background: rgb(var(--p1));
		@include alignJustifyCenter;
	}

	&__text {
		@include mobile {
			display: none;
		}
	}
}
</style>