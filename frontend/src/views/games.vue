<template>
  <div class="usd-net-v-games" ref="scrollContainer">
    <div class="usd-net-v-games__title">
      <h1>Games</h1>
      <div class="usd-net-v-games__title-button">
        <Button classes="usd-net-v-games__title-button-icon" @click="showCreateGameModal = true">
          <i class="ti ti-plus"></i>
        </Button>
      </div>
    </div>
    <Loading v-if="isLoadingCategories"></Loading>
    <Tabs
      v-else
      class="usd-net-v-games__tabs"
      v-bind="{
        tabs,
      }"
      v-model:modelValue="query.categoryId"
    />
    <div class="usd-net-v-games__filters">
      <Input
        v-for="filter in filters"
        :key="filter.name"
        :label="filter.label"
        v-model:modelValue="query[filter.name]"
      />
    </div>
    <Loading v-if="isLoadingGames" class="usd-net-v-games__loading"></Loading>
    <div v-else class="usd-net-v-games__cards">
      <GameCard v-for="game in games" :key="game.id" :game="game" />
    </div>
    <div v-if="isLoadingMore" class="usd-net-v-games__loading-more">
      <Loading></Loading>
    </div>
    <div ref="scrollTrigger" class="usd-net-v-games__scroll-trigger"></div>
  </div>
</template>

<script setup lang="ts">
import Tabs from '@/components/tabs.vue'
import GameCard from '@/components/game/card.vue'
import Input from '@/components/input.vue'
import Loading from '@/components/loading.vue'
import Button from '@/components/button.vue'
import { useCategory } from '@/composables/useCategory'
import { useGame } from '@/composables/useGame'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { IGameQuery } from '@/models/game'
const { categories, isLoading: isLoadingCategories } = useCategory()
const {
  games,
  isLoading: isLoadingGames,
  isLoadingMore,
  query,
  loadMore,
  hasMore,
  showCreateGameModal,
  debouncedGetGames,
} = useGame()

const filters = computed<{ name: keyof IGameQuery; label: string }[]>(() => [
  { name: 'search', label: 'Search' },
  { name: 'publisher', label: 'Publisher' },
  { name: 'releaseDate', label: 'Release Date' },
])
const tabs = computed(() => {
  return [
    { label: 'All', value: '' },
    ...(categories.value?.map((category) => ({
      label: category.name,
      value: category.id.toString(),
    })) ?? []),
  ]
})

let observer: IntersectionObserver | null = null
const scrollTrigger = ref<HTMLElement | null>(null)
onMounted(() => {
  if (!scrollTrigger.value) return

  observer = new IntersectionObserver(
    (entries) => {
      const [entry] = entries
      if (entry?.isIntersecting && hasMore.value && !isLoadingMore.value) {
        loadMore()
      }
    },
    {
      root: null,
      rootMargin: '200px',
      threshold: 0.1,
    },
  )

  observer.observe(scrollTrigger.value)
})

onUnmounted(() => {
  if (observer && scrollTrigger.value) {
    observer.unobserve(scrollTrigger.value)
  }
})

watch(query, () => {
  debouncedGetGames()
}, {
  deep: true,
  immediate: true,
})
</script>

<style lang="scss">
.usd-net-v-games {
  &__title {
    @include displayFlex;
    align-items: center;
    font-size: 3.2rem;
    font-weight: 600;
    color: var(--n1);
    gap: 1rem;
    &-button {
      position: relative;
      height: 4.4rem;
      width: 4.4rem;
      &-icon {
        @include buttonCircleSlide;
        @include alignJustifyCenter;
        border-radius: 50%;
        font-size: 2.4rem;
        height: 100%;
        width: 100%;
        color: var(--n1);
      }
    }
  }

  &__tabs {
    margin: 2rem 0;
  }

  &__filters {
    @include displayFlex;
    gap: 1rem;
    margin: 2rem 0;
    max-width: 50%;
  }

  &__cards {
    position: relative;
    transition: opacity 0.2s ease;
    @include responsive-grid($mobile-cols: 1, $tablet-cols: 2, $desktop-cols: 3, $gap: 1.5rem);

    @include mobile {
      gap: 1rem;
    }

    &-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }
  }

  &__loading {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  &__scroll-trigger {
    height: 1px;
    width: 100%;
  }
}
</style>
