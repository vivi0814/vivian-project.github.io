// 隱私模式或封鎖儲存時 localStorage 會丟錯，統一在這裡擋掉
export const load = (key, allowed, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return allowed.includes(value) ? value : fallback
  } catch {
    return fallback
  }
}
export const save = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {}
}
