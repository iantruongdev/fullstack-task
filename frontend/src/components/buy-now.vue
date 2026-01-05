<template>
	<div @click.stop="handleClick" class="usd-net-c-buy-now" :class="{ 'disabled': isLoadingBuyGame }">
		<Loading v-if="isLoadingBuyGame" size="xs" />
		<template v-else>
			<span>Buy Now</span>
			<i class="ti ti-arrow-right"></i>
		</template>
	</div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/useAuth'
import { useGame } from '@/composables/useGame'
import Loading from '@/components/loading.vue'
import { useWallet } from '@/composables/useWallet'
import { computed } from 'vue'

const props = defineProps<{ gameId: string }>()
const { isAuthenticated, showLoginModal } = useAuth()
const { games } = useGame()
const { balance, showDepositModal, buyGame, isLoadingBuyGame } = useWallet()

const game = computed(() => games.value.find((game) => game.id === props.gameId))

const handleClick = async () => {
	if (!isAuthenticated.value) {
		showLoginModal.value = true
		return
	}
	if (balance.value < (game.value?.price ?? 0)) {
		showDepositModal.value = true
		return
	}
	const success = await buyGame(props.gameId, game.value?.price ?? 0)
	if (success) {
		alert(`Successfully purchased ${game.value?.name}!`)
	} else {
		alert('Failed to purchase game!')
	}
}
</script>

<style lang="scss">
.usd-net-c-buy-now {
	position: relative;
	height: 3.6rem;
	border-radius: 2.5rem;
	@include displayFlex;
	align-items: center;
	justify-content: center;
	gap: 0.8rem;
	background: rgb(var(--s1));
	color: rgb(var(--n1));
	transition: all 0.5s ease;
	cursor: pointer;
	padding: 0 2rem;
	white-space: nowrap;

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
}
</style>