<template>
  <div v-if="renewals.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
    <div class="flex items-center mb-3">
      <div class="text-yellow-600 mr-2">⚠️</div>
      <h3 class="text-lg font-medium text-yellow-800">即将到期的订阅</h3>
    </div>
    <div class="space-y-2">
      <div
        v-for="renewal in renewals"
        :key="renewal.id"
        class="flex items-center justify-between bg-white rounded-lg p-3 border border-yellow-200"
      >
        <div class="flex items-center space-x-3">
          <div class="w-2 h-2 rounded-full" :class="getRenewalStatusColor(renewal.daysUntilRenewal)"></div>
          <div>
            <p class="font-medium text-gray-900">{{ renewal.name }}</p>
            <p class="text-sm text-gray-600">{{ renewal.category }}</p>
          </div>
        </div>
        <div class="text-right">
          <p class="font-medium text-gray-900">{{ formatCurrency(renewal.amount, renewal.currency, true) }}</p>
          <p class="text-sm" :class="getRenewalTextColor(renewal.daysUntilRenewal)">
            {{ getRenewalText(renewal.daysUntilRenewal) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { formatCurrency } from '../utils/subscription.js'

export default {
  name: 'UpcomingRenewals',
  props: {
    renewals: {
      type: Array,
      default: () => []
    }
  },
  setup() {
    function getRenewalStatusColor(days) {
      if (days <= 3) return 'bg-red-500'
      if (days <= 7) return 'bg-yellow-500'
      return 'bg-green-500'
    }

    function getRenewalTextColor(days) {
      if (days <= 3) return 'text-red-600'
      if (days <= 7) return 'text-yellow-600'
      return 'text-green-600'
    }

    function getRenewalText(days) {
      if (days === 0) return '今天到期'
      if (days === 1) return '明天到期'
      return `${days} 天后到期`
    }

    return {
      formatCurrency,
      getRenewalStatusColor,
      getRenewalTextColor,
      getRenewalText
    }
  }
}
</script>