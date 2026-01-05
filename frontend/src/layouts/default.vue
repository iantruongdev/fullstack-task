<template>
	<div class="usd-net-l">
		<Header class="usd-net-l-header" />
		<main class="usd-net-l-main">
			<slot />
		</main>
		<Footer class="usd-net-l-footer" />
	</div>
</template>

<script setup lang="ts">
import Header from '@/components/header/index.vue'
import Footer from '@/components/footer/index.vue'
</script>


<style lang="scss">
.usd-net-l {
	min-height: 100vh;
	@include displayFlex;
	flex-direction: column;
	align-items: center;

	&-header {
		width: 100%;
		height: 12rem;
	}

	&-main {
		margin: 12rem 5rem;
		max-width: 144rem;
		padding-top: 2rem;
	}

	&-footer {
		width: 100%;
		height: 6rem;
	}
}

.page-enter-active,
.page-leave-active {
	transition: opacity 0.3s ease;
}

.page-enter-from,
.page-leave-to {
	opacity: 0;
}
</style>