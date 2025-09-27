<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
      <div class="p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-gray-900">
            {{ subscription ? '编辑订阅' : '添加订阅' }}
          </h2>
          <button
            @click="$emit('cancel')"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- 服务名称 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              服务名称 *
            </label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="如：Netflix"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- 订阅类别 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              订阅类别 *
            </label>
            <select
              v-model="form.category"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择类别</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>

          <!-- 费用和币种 -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                费用 *
              </label>
              <input
                v-model.number="form.amount"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="98"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                币种 *
              </label>
              <select
                v-model="form.currency"
                required
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option v-for="currency in currencies" :key="currency.code" :value="currency.code">
                  {{ currency.symbol }} {{ currency.name }}
                </option>
              </select>
            </div>
          </div>

          <!-- 计费周期 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              计费周期 *
            </label>
            <select
              v-model="form.billingCycle"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择计费周期</option>
              <option v-for="cycle in billingCycles" :key="cycle.value" :value="cycle.value">
                {{ cycle.label }}
              </option>
            </select>
          </div>

          <!-- 首次付款日期 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              首次付款日期 *
            </label>
            <input
              v-model="form.firstPaymentDate"
              type="date"
              required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- 备注 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              备注
            </label>
            <textarea
              v-model="form.notes"
              rows="3"
              placeholder="共享账号、登录方式等信息"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <!-- 按钮 -->
          <div class="flex space-x-3 pt-4">
            <button
              type="submit"
              class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {{ subscription ? '更新' : '添加' }}
            </button>
            <button
              type="button"
              @click="$emit('cancel')"
              class="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { SUBSCRIPTION_CATEGORIES, BILLING_CYCLES, CURRENCIES } from '../utils/subscription.js'

export default {
  name: 'SubscriptionModal',
  props: {
    subscription: {
      type: Object,
      default: null
    }
  },
  emits: ['save', 'cancel'],
  setup(props, { emit }) {
    const form = ref({
      name: '',
      category: '',
      amount: 0,
      currency: 'CNY',
      billingCycle: '',
      firstPaymentDate: '',
      notes: ''
    })

    const categories = SUBSCRIPTION_CATEGORIES
    const billingCycles = BILLING_CYCLES
    const currencies = CURRENCIES

    onMounted(() => {
      if (props.subscription) {
        form.value = {
          name: props.subscription.name || '',
          category: props.subscription.category || '',
          amount: props.subscription.amount || 0,
          currency: props.subscription.currency || 'CNY',
          billingCycle: props.subscription.billingCycle || '',
          firstPaymentDate: props.subscription.firstPaymentDate || '',
          notes: props.subscription.notes || ''
        }
      } else {
        const today = new Date().toISOString().split('T')[0]
        form.value.firstPaymentDate = today
      }
    })

    function handleSubmit() {
      if (!form.value.name || !form.value.category || !form.value.amount || !form.value.billingCycle || !form.value.firstPaymentDate) {
        alert('请填写所有必填字段')
        return
      }

      emit('save', form.value)
    }

    return {
      form,
      categories,
      billingCycles,
      currencies,
      handleSubmit
    }
  }
}
</script>