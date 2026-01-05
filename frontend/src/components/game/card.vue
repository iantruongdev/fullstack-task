<template>
	<div class="usd-net-c-g-card">
		<!-- HEADER -->
		<div class="usd-net-c-g-card__header">
			<div class="usd-net-c-g-card__header-img">
				<img src="/img/card.png" alt="Tournament Header" />
			</div>
			<div class="usd-net-c-g-card__header-status">
				<div class="usd-net-c-g-card__header-status-text">
					{{ game.publisher }}
				</div>
			</div>
		</div>

		<!-- BODY -->
		<div class="usd-net-c-g-card__body">
			<div class="usd-net-c-g-card__body-title">
				{{ game.name }}
			</div>
			<div class="usd-net-c-g-card__body-price">
				<i class="ti ti-ticket fs-base"></i>
				$ {{ game.price.toFixed(2) }}
			</div>
			<div class="usd-net-c-g-card__body-description">
				<div class="usd-net-c-g-card__body-description-item">
					<i class="ti ti-calendar fs-base tcn-1"></i>
					<span class="tcn-1 fs-sm">
						{{ formatDate(game.releaseDate) }}
					</span>
				</div>
				<div class="usd-net-c-g-card__body-description-item">
					<i class="ti ti-users fs-base"></i>
					<span class="usd-net-tcn-6 fs-sm">
						{{ game.publisher }}
					</span>
				</div>
			</div>
		</div>

		<!-- FOOTER -->
		<div class="usd-net-c-g-card__footer">
			<BuyNow :disabled="false" :gameId="Number(game.id)" />
		</div>
	</div>
</template>

<script setup lang="ts">
import BuyNow from '@/components/buy-now.vue'
import type { IGame } from '@/models/game'
import { formatDate } from '@/utils/timer'

const props = defineProps<{
	game: IGame
}>()
</script>

<style lang="scss">
.usd-net-c-g-card {
	background: rgb(var(--n4));
	border: 1px solid rgb(var(--n3));
	border-radius: 1.8rem;
	transition: all 0.7s ease-in-out;
	padding: 1.5rem;
	width: fit-content;
	cursor: pointer;
	min-width: 30rem;

	&__header {
		position: relative;
		margin-bottom: 3rem;

		&-img {
			border-radius: 1.2rem;
			max-height: 23rem;
			width: 100%;
			height: 100%;
			overflow: hidden;

			img {
				transition: all 0.5s ease;
				border-radius: inherit;
				height: 100%;
				width: 100%;

				&:hover {
					transform: scale(1.1);
				}
			}
		}

		&-status {
			position: absolute;
			left: 0;
			bottom: -1rem;
			border-radius: 4.6rem;
			border: 0.1rem solid rgb(var(--s1));
			background: rgb(var(--n4));
			transition: all .5s ease;
			padding: 0.5rem 1.5rem;

			&-text {
				position: relative;
				font-size: 1.6rem;
				font-weight: 600;
				color: var(--n1);
				padding-left: 1.5rem;
				text-transform: capitalize;

				&:before {
					content: "";
					position: absolute;
					left: 0;
					top: 50%;
					transform: translateY(-50%);
					display: inline-block;
					background: rgb(var(--n1));
					border-radius: 50%;
					width: .6rem;
					height: .6rem;
				}
			}
		}
	}

	&__body {
		margin-bottom: 2rem;

		i {
			color: rgb(var(--p1));
		}

		&-title {
			position: relative;
			font-size: 1.6rem;
			font-weight: 600;
			color: var(--n1);
			padding-bottom: 1rem;

			&:after {
				content: "";
				position: absolute;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 1px;
				background: rgb(var(--n3), .6)
			}
		}

		&-price {
			position: relative;
			@include displayFlex;
			align-items: center;
			gap: 0.5rem;
			font-size: 1.6rem;
			font-weight: 600;
			background: rgb(var(--n3), .6);
			color: var(--n1);
			padding: 0.5rem 1rem;
			border-radius: 0.5rem;
			width: fit-content;
			margin-top: 1rem;
		}

		&-description {
			position: relative;
			@include displayFlex;
			align-items: center;
			gap: 1rem;
			padding: 1rem 0;

			&:after {
				content: "";
				position: absolute;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 1px;
				background: rgb(var(--n3), .6)
			}

			&-item {
				@include displayFlex;
				align-items: center;
				gap: 0.5rem;
				font-size: 1.4rem;
				background: rgb(var(--n3), .6);
				padding: 0.5rem 1rem;
				border-radius: 0.5rem;
			}
		}
	}

	&:hover {
		border: 1px solid rgb(var(--p1));

		.usd-net-c-g-card {
			&__header {
				&-img {
					img {
						transform: scale(1.1);
					}
				}

				&-status {
					background: rgb(var(--p1));
					border: 0.1rem solid rgb(var(--p1));
				}

				&-title {
					color: rgb(var(--p1));
				}
			}

			&-body {
				&-title {
					color: rgb(var(--p1));
				}
			}
		}
	}
}
</style>
