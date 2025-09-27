// 货币汇率配置（相对于人民币 CNY）
// 注意：这里使用的是静态汇率，实际项目中可以接入实时汇率API
export const EXCHANGE_RATES = {
  CNY: 1,        // 人民币基准
  USD: 7.2,      // 美元兑人民币
  EUR: 7.8,      // 欧元兑人民币
  GBP: 9.1,      // 英镑兑人民币
  JPY: 0.049     // 日元兑人民币
}

export const BASE_CURRENCY = 'CNY' // 基准货币

// 将指定货币金额换算为基准货币（人民币）
export function convertToBaseCurrency(amount, fromCurrency) {
  if (!amount || !fromCurrency) return 0

  const rate = EXCHANGE_RATES[fromCurrency]
  if (!rate) {
    console.warn(`Unknown currency: ${fromCurrency}, using 1:1 rate`)
    return amount
  }

  return amount * rate
}

// 将基准货币（人民币）金额换算为指定货币
export function convertFromBaseCurrency(baseAmount, toCurrency) {
  if (!baseAmount || !toCurrency) return 0

  const rate = EXCHANGE_RATES[toCurrency]
  if (!rate) {
    console.warn(`Unknown currency: ${toCurrency}, using 1:1 rate`)
    return baseAmount
  }

  return baseAmount / rate
}

// 获取货币汇率（相对于基准货币）
export function getExchangeRate(currency) {
  return EXCHANGE_RATES[currency] || 1
}

// 格式化显示带有汇率信息的金额
export function formatCurrencyWithRate(amount, currency, showRate = false) {
  const currencyInfo = CURRENCIES.find(c => c.code === currency)
  const symbol = currencyInfo ? currencyInfo.symbol : currency

  let formatted = `${symbol}${amount.toFixed(2)}`

  if (showRate && currency !== BASE_CURRENCY) {
    const rate = EXCHANGE_RATES[currency]
    const baseCurrencyAmount = convertToBaseCurrency(amount, currency)
    formatted += ` (≈¥${baseCurrencyAmount.toFixed(2)})`
  }

  return formatted
}

// 更新汇率（为将来扩展实时汇率做准备）
export function updateExchangeRates(newRates) {
  Object.assign(EXCHANGE_RATES, newRates)

  // 保存到本地存储
  try {
    localStorage.setItem('folio_exchange_rates', JSON.stringify(EXCHANGE_RATES))
  } catch (error) {
    console.error('Failed to save exchange rates:', error)
  }
}

// 从本地存储加载汇率
export function loadExchangeRates() {
  try {
    const saved = localStorage.getItem('folio_exchange_rates')
    if (saved) {
      const rates = JSON.parse(saved)
      Object.assign(EXCHANGE_RATES, rates)
    }
  } catch (error) {
    console.error('Failed to load exchange rates:', error)
  }
}

// 获取汇率最后更新时间
export function getLastUpdateTime() {
  try {
    return localStorage.getItem('folio_exchange_rates_updated') || '静态汇率'
  } catch (error) {
    return '静态汇率'
  }
}

// 导入货币配置
import { CURRENCIES } from './subscription.js'