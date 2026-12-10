import '@fontsource/play/cyrillic-400.css'
import '@fontsource/play/cyrillic-700.css'
import '@fontsource/play/latin-400.css'
import '@fontsource/play/latin-700.css'
import './styles.css'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

createApp(App).use(pinia).use(router).mount('#app')
