import { createApp } from 'vue'
import App from './App.vue'
// The real CRM design system's compiled stylesheets — give the ported chart
// primitives (and any `Card`/`Dropdown`/etc. you use) their real tokens/theme.
// Order matters: this mirrors apps/crm/core/mfe/app/src/styles.css exactly.
import '@virtuous/generosity-design-system/dist/global-styles.css'
import '@virtuous/generosity-design-system/dist/style.css'
// Pin to light mode until the design system finishes its dark theme — same
// reason the real mfe pins it (see the file for the full rationale).
import './light-mode-pin.css'
import './style.css'

createApp(App).mount('#app')
