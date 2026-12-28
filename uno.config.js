import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3()],
  theme: {
    // 顏色都指向 CSS 變數，切換 data-theme 就會全站換色（變數在 src/styles/main.css）
    colors: {
      bg: 'var(--bg)',
      fg: 'var(--fg)',
      muted: 'var(--muted)',
      accent: 'var(--accent)',
      line: 'var(--line)',
    },
    fontFamily: {
      display: 'var(--font-display)',
      sans: 'var(--font-sans)',
    },
  },
  shortcuts: {
    'page-x': 'px-5 md:px-10 xl:px-16',
    // 名稱不要用 link- 開頭：UnoCSS 會當成 :link 變體而不產生樣式
    'inline-link': 'underline decoration-2 underline-offset-6 decoration-accent hover:text-accent transition-colors',
  },
})
