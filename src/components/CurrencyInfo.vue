<template>
  <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-sm font-medium text-blue-800 flex items-center">
        💱 货币汇率信息
      </h3>
      <span class="text-xs text-blue-600">{{ lastUpdateTime }}</span>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
      <div
        v-for="currency in displayCurrencies"
        :key="currency.code"
        class="bg-white rounded-lg p-2 border border-blue-100"
      >
        <div class="font-medium text-gray-800">{{ currency.symbol }} {{ currency.name }}</div>
        <div class="text-blue-600">
          {{ currency.code === 'CNY' ? '基准货币' : `1 ${currency.code} = ¥${getExchangeRate(currency.code).toFixed(2)}` }}
        </div>
      </div>
    </div>

    <div class="mt-3 text-xs text-blue-600">
      💡 所有金额统计均以人民币为基准进行换算
    </div>
  </div>
</template>

<script>
import { CURRENCIES } from '../utils/subscription.js'
import { getExchangeRate, getLastUpdateTime } from '../utils/currency.js'

export default {
  name: 'CurrencyInfo',
  setup() {
    const displayCurrencies = CURRENCIES
    const lastUpdateTime = getLastUpdateTime()

    return {
      displayCurrencies,
      lastUpdateTime,
      getExchangeRate
    }
  }
}
</script>