import { convertToBaseCurrency, BASE_CURRENCY } from './currency.js'

export const BILLING_CYCLES = [
  { value: 'monthly', label: '每月', months: 1 },
  { value: 'quarterly', label: '每季度', months: 3 },
  { value: 'yearly', label: '每年', months: 12 }
]

export const SUBSCRIPTION_CATEGORIES = [
  '流媒体',
  'AI 服务',
  '生活购物',
  '工具软件',
  '云存储',
  '音乐',
  '游戏',
  '新闻阅读',
  '健身运动',
  '其他'
]

export const CURRENCIES = [
  { code: 'CNY', symbol: '¥', name: '人民币' },
  { code: 'USD', symbol: '$', name: '美元' },
  { code: 'EUR', symbol: '€', name: '欧元' },
  { code: 'GBP', symbol: '£', name: '英镑' },
  { code: 'JPY', symbol: '¥', name: '日元' }
]

export function calculateNextRenewalDate(firstPaymentDate, billingCycle) {
  const date = new Date(firstPaymentDate)
  const cycle = BILLING_CYCLES.find(c => c.value === billingCycle)

  if (!cycle) return date

  const today = new Date()
  while (date <= today) {
    date.setMonth(date.getMonth() + cycle.months)
  }

  return date
}

export function calculateMonthlyAmount(amount, billingCycle, currency = 'CNY') {
  const cycle = BILLING_CYCLES.find(c => c.value === billingCycle)
  const monthlyAmount = cycle ? amount / cycle.months : amount

  // 转换为基准货币（人民币）
  return convertToBaseCurrency(monthlyAmount, currency)
}

export function formatCurrency(amount, currencyCode = 'CNY', showRate = false) {
  const currency = CURRENCIES.find(c => c.code === currencyCode)
  const symbol = currency ? currency.symbol : '¥'

  let formatted = `${symbol}${amount.toFixed(2)}`

  // 如果显示汇率且不是基准货币，则显示换算后的人民币金额
  if (showRate && currencyCode !== BASE_CURRENCY) {
    const baseCurrencyAmount = convertToBaseCurrency(amount, currencyCode)
    formatted += ` (≈¥${baseCurrencyAmount.toFixed(2)})`
  }

  return formatted
}

// 格式化基准货币金额（总是显示人民币）
export function formatBaseCurrency(amount) {
  return `¥${amount.toFixed(2)}`
}

export function getDaysUntilRenewal(renewalDate) {
  const today = new Date()
  const renewal = new Date(renewalDate)
  const diffTime = renewal - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}