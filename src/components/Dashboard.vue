<template>
  <div class="space-y-6">
    <!-- 数据统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard
        title="月度支出"
        :value="formatBaseCurrency(totalMonthlyAmount)"
        icon="💰"
        color="blue"
      />
      <StatCard
        title="年度支出"
        :value="formatBaseCurrency(totalYearlyAmount)"
        icon="📊"
        color="green"
      />
      <StatCard
        title="订阅数量"
        :value="subscriptions.length"
        icon="📱"
        color="purple"
      />
    </div>

    <!-- 即将到期提醒 -->
    <UpcomingRenewals :renewals="upcomingRenewals" />

    <!-- 通知设置 -->
    <NotificationSettings />

    <!-- 货币汇率信息 -->
    <CurrencyInfo />

    <!-- 操作栏 -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
      <div class="flex flex-wrap gap-2">
        <button
          @click="showAddModal = true"
          class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 添加订阅
        </button>
        <select
          v-model="sortBy"
          class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="nextRenewal">按续费日期排序</option>
          <option value="amount">按费用排序</option>
          <option value="name">按名称排序</option>
        </select>
        <select
          v-model="filterCategory"
          class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">所有类别</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>
    </div>

    <!-- 订阅列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <SubscriptionCard
        v-for="subscription in filteredAndSortedSubscriptions"
        :key="subscription.id"
        :subscription="subscription"
        @edit="editSubscription"
        @delete="deleteSubscriptionItem"
      />
    </div>

    <!-- 空状态 -->
    <div
      v-if="subscriptions.length === 0"
      class="text-center py-12 bg-white rounded-lg shadow-sm"
    >
      <div class="text-6xl mb-4">📱</div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">还没有任何订阅</h3>
      <p class="text-gray-600 mb-4">开始添加你的第一个订阅服务吧</p>
      <button
        @click="showAddModal = true"
        class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        添加订阅
      </button>
    </div>

    <!-- 添加/编辑订阅模态框 -->
    <SubscriptionModal
      v-if="showAddModal || editingSubscription"
      :subscription="editingSubscription"
      @save="handleSaveSubscription"
      @cancel="handleCancelEdit"
    />
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useSubscriptions } from '../composables/useSubscriptions.js'
import { formatCurrency, formatBaseCurrency, SUBSCRIPTION_CATEGORIES } from '../utils/subscription.js'
import StatCard from './StatCard.vue'
import UpcomingRenewals from './UpcomingRenewals.vue'
import SubscriptionCard from './SubscriptionCard.vue'
import SubscriptionModal from './SubscriptionModal.vue'
import NotificationSettings from './NotificationSettings.vue'
import CurrencyInfo from './CurrencyInfo.vue'

export default {
  name: 'Dashboard',
  components: {
    StatCard,
    UpcomingRenewals,
    SubscriptionCard,
    SubscriptionModal,
    NotificationSettings,
    CurrencyInfo
  },
  setup() {
    const {
      subscriptions,
      totalMonthlyAmount,
      totalYearlyAmount,
      upcomingRenewals,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      sortSubscriptions
    } = useSubscriptions()

    const showAddModal = ref(false)
    const editingSubscription = ref(null)
    const sortBy = ref('nextRenewal')
    const filterCategory = ref('')

    const categories = SUBSCRIPTION_CATEGORIES

    const filteredAndSortedSubscriptions = computed(() => {
      let filtered = subscriptions.value

      if (filterCategory.value) {
        filtered = filtered.filter(sub => sub.category === filterCategory.value)
      }

      return sortSubscriptions(sortBy.value).filter(sub =>
        filterCategory.value ? sub.category === filterCategory.value : true
      )
    })

    function editSubscription(subscription) {
      editingSubscription.value = { ...subscription }
    }

    function deleteSubscriptionItem(id) {
      if (confirm('确定要删除这个订阅吗？')) {
        deleteSubscription(id)
      }
    }

    function handleSaveSubscription(subscriptionData) {
      if (editingSubscription.value) {
        updateSubscription(editingSubscription.value.id, subscriptionData)
        editingSubscription.value = null
      } else {
        addSubscription(subscriptionData)
        showAddModal.value = false
      }
    }

    function handleCancelEdit() {
      showAddModal.value = false
      editingSubscription.value = null
    }

    return {
      subscriptions,
      totalMonthlyAmount,
      totalYearlyAmount,
      upcomingRenewals,
      showAddModal,
      editingSubscription,
      sortBy,
      filterCategory,
      categories,
      filteredAndSortedSubscriptions,
      editSubscription,
      deleteSubscriptionItem,
      handleSaveSubscription,
      handleCancelEdit,
      formatCurrency,
      formatBaseCurrency
    }
  }
}
</script>