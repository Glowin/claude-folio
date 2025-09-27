<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-6xl mx-auto px-4 py-4">
        <h1 class="text-2xl font-bold text-gray-900">
          合订为一 <span class="text-blue-600">Folio</span>
        </h1>
        <p class="text-gray-600 mt-1">订阅服务管理工具</p>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-8">
      <Dashboard />
    </main>
  </div>
</template>

<script>
import Dashboard from './components/Dashboard.vue'

export default {
  name: 'App',
  components: {
    Dashboard
  }
}
</script>