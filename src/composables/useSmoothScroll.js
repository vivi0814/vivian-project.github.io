import { onBeforeUnmount, onMounted } from 'vue'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, MOTION_OK } from './motion'

/** Lenis 平滑滾動 + 錨點。減少動態效果時不啟用，錨點走瀏覽器原生行為。 */
export function useSmoothScroll() {
  const mm = gsap.matchMedia()

  onMounted(() => {
    mm.add(MOTION_OK, () => {
      const lenis = new Lenis()
      const raf = (time) => lenis.raf(time * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)

      const onClick = (e) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const link = e.target.closest('a[href^="#"]')
        const target = link && document.getElementById(link.hash.slice(1))
        if (!target) return
        e.preventDefault()
        if (location.hash !== link.hash) history.pushState(null, '', link.hash)
        lenis.scrollTo(target)
        target.focus({ preventScroll: true }) // 讓鍵盤焦點跟著跳過去
      }
      document.addEventListener('click', onClick)

      return () => {
        document.removeEventListener('click', onClick)
        gsap.ticker.remove(raf)
        lenis.destroy()
      }
    })
  })
  onBeforeUnmount(() => mm.revert())
}
