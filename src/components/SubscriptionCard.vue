<template>
  <div class="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
    <div class="flex items-start justify-between mb-4">
      <div class="flex-1">
        <h3 class="text-lg font-medium text-gray-900 mb-1">{{ subscription.name }}</h3>
        <span class="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
          {{ subscription.category }}
        </span>
      </div>
      <div class="flex space-x-2">
        <button
          @click="$emit('edit', subscription)"
          class="text-gray-400 hover:text-blue-600 transition-colors"
        >
          ✏️
        </button>
        <button
          @click="$emit('delete', subscription.id)"
          class="text-gray-400 hover:text-red-600 transition-colors"
        >
          🗑️
        </button>
      </div>
    </div>

    <div class="space-y-3">
      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-600">费用</span>
        <span class="font-medium text-gray-900">
          {{ formatCurrency(subscription.amount, subscription.currency, true) }}
          <span class="text-sm text-gray-500">/ {{ getBillingCycleLabel(subscription.billingCycle) }}</span>
        </span>
      </div>

      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-600">月均费用</span>
        <span class="font-medium text-green-600">
          {{ formatBaseCurrency(calculateMonthlyAmount(subscription.amount, subscription.billingCycle, subscription.currency)) }}
        </span>
      </div>

      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-600">下次续费</span>
        <div class="text-right">
          <p class="font-medium text-gray-900">{{ formatDate(nextRenewalDate) }}</p>
          <p class="text-sm" :class="getRenewalTextColor(daysUntilRenewal)">
            {{ getRenewalText(daysUntilRenewal) }}
          </p>
        </div>
      </div>

      <div v-if="subscription.notes" class="pt-2 border-t border-gray-100">
        <p class="text-sm text-gray-600">{{ subscription.notes }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import {
  formatCurrency,
  formatBaseCurrency,
  calculateMonthlyAmount,
  calculateNextRenewalDate,
  getDaysUntilRenewal,
  BILLING_CYCLES
} from '../utils/subscription.js'

export default {
  name: 'SubscriptionCard',
  props: {
    subscription: {
      type: Object,
      required: true
    }
  },
  emits: ['edit', 'delete'],
  setup(props) {
    const nextRenewalDate = computed(() =>
      calculateNextRenewalDate(props.subscription.firstPaymentDate, props.subscription.billingCycle)
    )

    const daysUntilRenewal = computed(() =>
      getDaysUntilRenewal(nextRenewalDate.value)
    )

    function getBillingCycleLabel(cycle) {
      const billingCycle = BILLING_CYCLES.find(c => c.value === cycle)
      return billingCycle ? billingCycle.label : cycle
    }

    function formatDate(date) {
      return new Date(date).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }

    function getRenewalTextColor(days) {
      if (days <= 3) return 'text-red-600'
      if (days <= 7) return 'text-yellow-600'
      return 'text-green-600'
    }

    function getRenewalText(days) {
      if (days === 0) return '今天到期'
      if (days === 1) return '明天到期'
      if (days < 0) return '已过期'
      return `${days} 天后`
    }

    return {
      nextRenewalDate,
      daysUntilRenewal,
      formatCurrency,
      formatBaseCurrency,
      calculateMonthlyAmount,
      getBillingCycleLabel,
      formatDate,
      getRenewalTextColor,
      getRenewalText
    }
  }
}
</script>