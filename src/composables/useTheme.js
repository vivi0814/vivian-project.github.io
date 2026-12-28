import { ref, watchEffect } from 'vue'
import { load, save } from './storage'

const THEMES = ['paper', 'night']
const theme = ref(load('theme', THEMES, 'paper'))

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value
  save('theme', theme.value)
})

export const useTheme = () => ({
  theme,
  nextTheme: () => (theme.value = THEMES[(THEMES.indexOf(theme.value) + 1) % THEMES.length]),
})
