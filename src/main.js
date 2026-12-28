import { createApp } from 'vue'
import './styles/main.css'
import 'virtual:uno.css' // 放在 main.css 之後，工具類才能蓋過 reset
import App from './App.vue'
import { magnetic } from './directives/magnetic'

createApp(App).directive('magnetic', magnetic).mount('#app')
