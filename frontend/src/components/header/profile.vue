<template>
	<div class="usd-net-c-header-profile" @click="handleClick">
		<img class="usd-net-c-header-profile__user-logo" src="/img/avatar1.png" alt="profile" />
		<div class="usd-net-c-header-profile__user-name">
			Ian
		</div>
		<i class="ti ti-chevron-down" :class="{ 'rotate': isMenuOpen }"></i>
		<Transition name="slide-fade">
			<div v-if="isMenuOpen" ref="menuRef" class="usd-net-c-header-profile__menu">
				<div class="usd-net-c-header-profile__menu-item" @click="handleDeposit">
					<i class="ti ti-wallet"></i>
					<span>Deposit</span>
				</div>
				<div v-if="isAuthenticated" class="usd-net-c-header-profile__menu-item" @click="logout">
					<i class="ti ti-logout"></i>
					<span>Logout</span>
				</div>
			</div>
		</Transition>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { onClickOutside } from '@vueuse/core'
import { useWallet } from '@/composables/useWallet'

const { logout, isAuthenticated } = useAuth()
const { showDepositModal } = useWallet()

const handleDeposit = () => {
	showDepositModal.value = true
}

const menuRef = ref<HTMLDivElement | null>(null)
onClickOutside(menuRef, () => isMenuOpen.value = false)

const isMenuOpen = ref(false)
const handleClick = () => {
	isMenuOpen.value = !isMenuOpen.value
}
</script>

<style lang="scss">
.usd-net-c-header-profile {
	position: relative;
	height: 5.2rem;
	@include displayFlex;
	align-items: center;
	gap: 1rem;
	cursor: pointer;

	&__user-logo {
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	&__user-name {
		font-size: 1.6rem;
		font-weight: 600;
		color: var(--n1);
	}

	i.ti-chevron-down {
		transition: transform 0.3s ease;
		
		&.rotate {
			transform: rotate(180deg);
		}
	}

	&__menu {
		position: absolute;
		top: 6rem;
		right: -6rem;
		z-index: 100;
		background: rgb(var(--n3));
		min-width: 15rem;
		border: 0.1rem solid rgb(var(--n4));
		border-radius: 1.2rem;
		padding: 1rem;
		box-shadow: 0 0.4rem 1.2rem rgb(var(--n4), 0.15);

		&-item {
			@include displayFlex;
			align-items: center;
			gap: 1rem;
			padding: 1rem;
			border-radius: 1.2rem;
			cursor: pointer;
			transition: all .3s ease;
			color: rgb(var(--n1));
			font-size: 1.4rem;
			white-space: nowrap;

			&:hover {
				background: rgb(var(--p1));
			}
			i {
				font-size: 1.8rem;
			}
		}
	}
}

.slide-fade-enter-active {
	transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
	transition: all 0.3s ease-in;
}

.slide-fade-enter-from {
	transform: translateX(2rem);
	opacity: 0;
}

.slide-fade-leave-to {
	transform: translateX(2rem);
	opacity: 0;
}
</style>