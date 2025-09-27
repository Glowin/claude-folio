import { ref } from 'vue'

export function useNotifications() {
  const permissionGranted = ref(false)
  const notificationSettings = ref({
    enabled: false,
    daysBeforeRenewal: 3
  })

  async function requestNotificationPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      permissionGranted.value = permission === 'granted'
      return permission === 'granted'
    }
    return false
  }

  function sendNotification(title, body, icon = null) {
    if (permissionGranted.value && 'Notification' in window) {
      new Notification(title, {
        body,
        icon: icon || '/favicon.ico',
        badge: '/favicon.ico'
      })
    }
  }

  function checkAndSendRenewalNotifications(subscriptions) {
    if (!notificationSettings.value.enabled || !permissionGranted.value) {
      return
    }

    const today = new Date()
    const targetDate = new Date()
    targetDate.setDate(today.getDate() + notificationSettings.value.daysBeforeRenewal)

    subscriptions.forEach(subscription => {
      const renewalDate = calculateNextRenewalDate(subscription.firstPaymentDate, subscription.billingCycle)
      const daysUntil = getDaysUntilRenewal(renewalDate)

      if (daysUntil === notificationSettings.value.daysBeforeRenewal) {
        sendNotification(
          `订阅即将续费`,
          `${subscription.name} 将在 ${daysUntil} 天后续费，费用为 ${formatCurrency(subscription.amount, subscription.currency)}`
        )
      }
    })
  }

  function exportToCalendar(subscriptions) {
    const events = subscriptions.map(subscription => {
      const renewalDate = calculateNextRenewalDate(subscription.firstPaymentDate, subscription.billingCycle)
      const startDate = new Date(renewalDate)
      const endDate = new Date(renewalDate)
      endDate.setHours(23, 59, 59)

      return {
        title: `${subscription.name} 续费`,
        start: startDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        end: endDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        description: `订阅服务续费\n费用: ${formatCurrency(subscription.amount, subscription.currency)}\n类别: ${subscription.category}\n备注: ${subscription.notes || '无'}`
      }
    })

    const icsContent = generateICSContent(events)
    downloadICSFile(icsContent)
  }

  function generateICSContent(events) {
    let ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Folio//订阅管理//CN',
      'CALSCALE:GREGORIAN'
    ]

    events.forEach(event => {
      ics.push(
        'BEGIN:VEVENT',
        `DTSTART:${event.start}`,
        `DTEND:${event.end}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
        `UID:${crypto.randomUUID()}@folio.app`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        'END:VEVENT'
      )
    })

    ics.push('END:VCALENDAR')
    return ics.join('\r\n')
  }

  function downloadICSFile(content) {
    const blob = new Blob([content], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'folio-subscriptions.ics'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  function loadNotificationSettings() {
    try {
      const saved = localStorage.getItem('folio_notification_settings')
      if (saved) {
        notificationSettings.value = { ...notificationSettings.value, ...JSON.parse(saved) }
      }
    } catch (error) {
      console.error('Error loading notification settings:', error)
    }
  }

  function saveNotificationSettings() {
    try {
      localStorage.setItem('folio_notification_settings', JSON.stringify(notificationSettings.value))
    } catch (error) {
      console.error('Error saving notification settings:', error)
    }
  }

  return {
    permissionGranted,
    notificationSettings,
    requestNotificationPermission,
    sendNotification,
    checkAndSendRenewalNotifications,
    exportToCalendar,
    loadNotificationSettings,
    saveNotificationSettings
  }
}

// 导入必要的工具函数
import { calculateNextRenewalDate, getDaysUntilRenewal, formatCurrency } from '../utils/subscription.js'