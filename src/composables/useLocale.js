import { computed, ref, watchEffect } from 'vue'
import { messages } from '../data/i18n'
import { load, save } from './storage'

// 放在模組層級，所有元件共用同一份狀態
const locale = ref(load('locale', ['en', 'zh'], 'en'))
const t = computed(() => messages[locale.value])

watchEffect(() => {
  document.documentElement.lang = locale.value === 'zh' ? 'zh-Hant' : 'en'
  document.title = t.value.docTitle
  save('locale', locale.value)
})

export const useLocale = () => ({
  locale,
  t,
  toggleLocale: () => (locale.value = locale.value === 'en' ? 'zh' : 'en'),
})
