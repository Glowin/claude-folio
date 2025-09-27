# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Folio (合订为一) is a subscription management tool built with Vue 3, focused on helping users track and manage their subscription services with multi-currency support and automatic cost calculations.

## Essential Commands

```bash
# Development
npm install        # Install dependencies
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
```

## Architecture & Key Patterns

### Data Flow Architecture
The application follows a reactive data flow pattern:
1. **Storage Layer** (`src/utils/storage.js`): localStorage wrapper with CRUD operations
2. **Composables Layer** (`src/composables/`): Business logic and state management
3. **Component Layer** (`src/components/`): UI components with reactive data binding

### Multi-Currency System
**Critical Pattern**: All financial calculations must go through the currency conversion system:
- Base currency is always CNY (Chinese Yuan)
- All amounts are converted to CNY for aggregation/statistics
- Display can show original currency + converted amount
- Exchange rates are static but designed for future API integration

Key functions:
- `calculateMonthlyAmount(amount, billingCycle, currency)` - Always pass currency parameter
- `convertToBaseCurrency(amount, fromCurrency)` - Converts any currency to CNY
- `formatBaseCurrency(amount)` - For displaying totals (always CNY)
- `formatCurrency(amount, currency, showRate)` - For displaying individual items

### Data Model
Subscription object structure:
```javascript
{
  id: string,           // crypto.randomUUID()
  name: string,         // Service name
  category: string,     // Predefined categories
  amount: number,       // Original amount
  currency: string,     // Currency code (CNY, USD, EUR, etc.)
  billingCycle: string, // 'monthly', 'quarterly', 'yearly'
  firstPaymentDate: string, // ISO date string
  notes: string,        // Optional
  createdAt: string     // ISO timestamp
}
```

### Composable Pattern
The app uses Vue 3 Composition API with custom composables:
- `useSubscriptions()`: Core subscription CRUD and calculations
- `useNotifications()`: Browser notifications and calendar export

### Component Hierarchy
```
App.vue
└── Dashboard.vue (main container)
    ├── StatCard.vue (statistics display)
    ├── UpcomingRenewals.vue (expiration warnings)
    ├── NotificationSettings.vue (notification controls)
    ├── CurrencyInfo.vue (exchange rate display)
    ├── SubscriptionCard.vue (individual subscription)
    └── SubscriptionModal.vue (add/edit form)
```

### Local Storage Strategy
- Subscriptions: `folio_subscriptions` key
- Notification settings: `folio_notification_settings` key
- Exchange rates: `folio_exchange_rates` key (for future dynamic rates)
- All data stays local - no server communication

### Currency Conversion Rules
When modifying currency-related code:
1. Always use `calculateMonthlyAmount(amount, cycle, currency)` for cost calculations
2. Total statistics should use `formatBaseCurrency()` (CNY display)
3. Individual items can use `formatCurrency(amount, currency, true)` for rate hints
4. Never mix currencies in aggregations without conversion

### Notification System
Uses browser Notification API with:
- Permission management
- Configurable advance warning (1-14 days)
- ICS calendar export functionality
- Local storage for user preferences

### Development Notes
- No build tools for linting/testing configured yet
- Uses modern browser features (crypto.randomUUID, Notification API)
- Designed for offline-first usage
- Chinese-English bilingual interface