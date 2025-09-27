<template>
  <div class="bg-white rounded-lg shadow-sm border p-6">
    <h3 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
      🔔 续费提醒设置
    </h3>

    <div class="space-y-4">
      <!-- 推送通知开关 -->
      <div class="flex items-center justify-between">
        <div>
          <label class="text-sm font-medium text-gray-700">启用推送通知</label>
          <p class="text-sm text-gray-500">在订阅即将续费时收到浏览器通知</p>
        </div>
        <label class="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            v-model="notificationSettings.enabled"
            @change="handleNotificationToggle"
            class="sr-only"
          >
          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <!-- 提醒天数设置 -->
      <div v-if="notificationSettings.enabled">
        <label class="block text-sm font-medium text-gray-700 mb-2">
          提前几天提醒
        </label>
        <select
          v-model="notificationSettings.daysBeforeRenewal"
          @change="saveNotificationSettings"
          class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="1">1 天前</option>
          <option value="3">3 天前</option>
          <option value="7">7 天前</option>
          <option value="14">14 天前</option>
        </select>
      </div>

      <!-- 权限状态显示 -->
      <div v-if="notificationSettings.enabled && !permissionGranted" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p class="text-sm text-yellow-800">
          需要授权浏览器通知权限才能接收提醒
        </p>
        <button
          @click="requestPermission"
          class="mt-2 bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700 transition-colors"
        >
          申请权限
        </button>
      </div>

      <!-- 日历导出 -->
      <div class="pt-4 border-t border-gray-100">
        <h4 class="text-sm font-medium text-gray-700 mb-2">📅 日历集成</h4>
        <p class="text-sm text-gray-500 mb-3">
          导出所有续费日期到日历应用，支持 Apple Calendar、Google Calendar 等
        </p>
        <button
          @click="handleExportToCalendar"
          :disabled="subscriptions.length === 0"
          class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          导出到日历
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useNotifications } from '../composables/useNotifications.js'
import { useSubscriptions } from '../composables/useSubscriptions.js'

export default {
  name: 'NotificationSettings',
  setup() {
    const {
      permissionGranted,
      notificationSettings,
      requestNotificationPermission,
      exportToCalendar,
      loadNotificationSettings,
      saveNotificationSettings
    } = useNotifications()

    const { subscriptions } = useSubscriptions()

    onMounted(() => {
      loadNotificationSettings()
      if ('Notification' in window) {
        permissionGranted.value = Notification.permission === 'granted'
      }
    })

    async function handleNotificationToggle() {
      if (notificationSettings.value.enabled && !permissionGranted.value) {
        const granted = await requestNotificationPermission()
        if (!granted) {
          notificationSettings.value.enabled = false
          return
        }
      }
      saveNotificationSettings()
    }

    async function requestPermission() {
      const granted = await requestNotificationPermission()
      if (!granted) {
        alert('无法获取通知权限，请在浏览器设置中手动开启')
      }
    }

    function handleExportToCalendar() {
      if (subscriptions.value.length === 0) {
        alert('没有订阅数据可以导出')
        return
      }
      exportToCalendar(subscriptions.value)
    }

    return {
      permissionGranted,
      notificationSettings,
      subscriptions,
      handleNotificationToggle,
      requestPermission,
      handleExportToCalendar,
      saveNotificationSettings
    }
  }
}
</script>

<style scoped>
.peer:checked + div {
  background-color: #2563eb;
}
.peer:checked + div:after {
  transform: translateX(1.25rem);
}
</style>