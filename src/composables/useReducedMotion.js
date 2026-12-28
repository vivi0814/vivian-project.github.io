import { onScopeDispose, ref } from 'vue'

/** 系統「減少動態效果」設定，使用者中途切換也會更新 */
export function useReducedMotion() {
  const query = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = ref(query.matches)
  const update = () => (reduced.value = query.matches)
  query.addEventListener('change', update)
  onScopeDispose(() => query.removeEventListener('change', update))
  return reduced
}
