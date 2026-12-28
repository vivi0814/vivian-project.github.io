import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'

export default defineConfig({
  // GitHub Pages 專案頁的子路徑，必須和 repo 名稱一致
  base: '/vivian-project.github.io/',
  plugins: [vue(), UnoCSS()],
})
