import '@fontsource/play/cyrillic-400.css'
import '@fontsource/play/cyrillic-700.css'
import '@fontsource/play/latin-400.css'
import '@fontsource/play/latin-700.css'
import './styles.css'
import './home.css'
import './library.css'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'

createApp(App).use(router).mount('#app')
