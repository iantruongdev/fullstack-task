<template>
  <div class="usd-view-index">
    <Games />
    <LoginModal />
    <CreateGameModal />
    <DepositModal />
  </div>
</template>

<script setup lang="ts">
import Games from '@/views/games.vue'
import LoginModal from '@/components/modal/login.vue'
import CreateGameModal from '@/components/modal/create-game.vue'
import DepositModal from '@/components/modal/deposit.vue'
import { useAuth } from '@/composables/useAuth'
import { useWallet } from '@/composables/useWallet'
import { watch } from 'vue'

const { isAuthenticated } = useAuth()
const { fetchBalance, connectWallet, disconnectWallet, balance, currency, recentTransactions } = useWallet()

watch(isAuthenticated, (authenticated: boolean) => {
  if (authenticated) {
    fetchBalance()
    connectWallet()
  } else {
    disconnectWallet()
    balance.value = 0
    currency.value = 'USD'
    recentTransactions.value = []
  }
}, { immediate: true })

</script>

<style lang="scss"></style>