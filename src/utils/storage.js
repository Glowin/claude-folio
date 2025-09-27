const STORAGE_KEY = 'folio_subscriptions'

export const storage = {
  getSubscriptions() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return []
    }
  },

  saveSubscriptions(subscriptions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions))
      return true
    } catch (error) {
      console.error('Error saving to localStorage:', error)
      return false
    }
  },

  addSubscription(subscription) {
    const subscriptions = this.getSubscriptions()
    const newSubscription = {
      ...subscription,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    }
    subscriptions.push(newSubscription)
    this.saveSubscriptions(subscriptions)
    return newSubscription
  },

  updateSubscription(id, updates) {
    const subscriptions = this.getSubscriptions()
    const index = subscriptions.findIndex(sub => sub.id === id)
    if (index !== -1) {
      subscriptions[index] = { ...subscriptions[index], ...updates }
      this.saveSubscriptions(subscriptions)
      return subscriptions[index]
    }
    return null
  },

  deleteSubscription(id) {
    const subscriptions = this.getSubscriptions()
    const filtered = subscriptions.filter(sub => sub.id !== id)
    this.saveSubscriptions(filtered)
    return filtered.length < subscriptions.length
  }
}