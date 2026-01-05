<template>
	<header class="usd-net-c-h">
		<div class="usd-net-c-h-logo" @click="router.push('/')">
			<img src="/img/logo.png" alt="logo" />
			<div class="usd-net-c-h-logo__text">
				USD Net
			</div>
		</div>
		<div class="usd-net-c-h-actions">
			<HeaderWallet />
			<HeaderProfile />
		</div>
	</header>
</template>

<script setup lang="ts">
import HeaderWallet from '@/components/header/wallet.vue';
import HeaderProfile from '@/components/header/profile.vue';
import { useRouter } from 'vue-router';
const router = useRouter();
</script>

<style lang="scss">
.usd-net-c-h {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	@include displayFlex;
	align-items: center;
	background-color: rgb(var(--n4));
	padding: 0 5rem;
	z-index: 1000;
	&-logo {
		flex: 1;
		@include displayFlex;
		align-items: center;
		height: 100%;

		img {
			width: 4.8rem;
			height: 4.8rem;
		}

		&__text {
			margin-left: 1.6rem;
			font-size: 2.4rem;
			color: rgb(var(--n1));
			@include mobile {
				display: none;
			}
		}
	}

	&-actions {
		@include displayFlex;
		align-items: center;
		gap: 2.5rem;
	}
}
</style>