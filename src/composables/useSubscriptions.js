import { ref, computed } from 'vue'
import { storage } from '../utils/storage.js'
import { calculateNextRenewalDate, calculateMonthlyAmount, getDaysUntilRenewal } from '../utils/subscription.js'

export function useSubscriptions() {
  const subscriptions = ref(storage.getSubscriptions())

  const totalMonthlyAmount = computed(() => {
    return subscriptions.value.reduce((total, sub) => {
      return total + calculateMonthlyAmount(sub.amount, sub.billingCycle, sub.currency)
    }, 0)
  })

  const totalYearlyAmount = computed(() => {
    return totalMonthlyAmount.value * 12
  })

  const upcomingRenewals = computed(() => {
    const now = new Date()
    return subscriptions.value
      .map(sub => ({
        ...sub,
        nextRenewalDate: calculateNextRenewalDate(sub.firstPaymentDate, sub.billingCycle),
        daysUntilRenewal: getDaysUntilRenewal(calculateNextRenewalDate(sub.firstPaymentDate, sub.billingCycle))
      }))
      .filter(sub => sub.daysUntilRenewal <= 30 && sub.daysUntilRenewal >= 0)
      .sort((a, b) => a.daysUntilRenewal - b.daysUntilRenewal)
  })

  function addSubscription(subscriptionData) {
    const newSubscription = storage.addSubscription(subscriptionData)
    subscriptions.value = storage.getSubscriptions()
    return newSubscription
  }

  function updateSubscription(id, updates) {
    const updated = storage.updateSubscription(id, updates)
    if (updated) {
      subscriptions.value = storage.getSubscriptions()
    }
    return updated
  }

  function deleteSubscription(id) {
    const success = storage.deleteSubscription(id)
    if (success) {
      subscriptions.value = storage.getSubscriptions()
    }
    return success
  }

  function getSubscriptionsByCategory(category) {
    return subscriptions.value.filter(sub => sub.category === category)
  }

  function sortSubscriptions(by = 'nextRenewal') {
    const sorted = [...subscriptions.value]

    switch (by) {
      case 'nextRenewal':
        return sorted.sort((a, b) => {
          const dateA = calculateNextRenewalDate(a.firstPaymentDate, a.billingCycle)
          const dateB = calculateNextRenewalDate(b.firstPaymentDate, b.billingCycle)
          return dateA - dateB
        })
      case 'amount':
        return sorted.sort((a, b) => {
          const amountA = calculateMonthlyAmount(a.amount, a.billingCycle)
          const amountB = calculateMonthlyAmount(b.amount, b.billingCycle)
          return amountB - amountA
        })
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name))
      default:
        return sorted
    }
  }

  return {
    subscriptions,
    totalMonthlyAmount,
    totalYearlyAmount,
    upcomingRenewals,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    getSubscriptionsByCategory,
    sortSubscriptions
  }
}