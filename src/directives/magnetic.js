import { gsap, FINE_POINTER } from '../composables/motion'

/** v-magnetic：滑鼠靠近時元素被輕輕吸過去，離開彈回 */
export const magnetic = {
  mounted(el) {
    el._mm = gsap.matchMedia()
    el._mm.add(FINE_POINTER, () => {
      const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
      const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
      const move = (e) => {
        const r = el.getBoundingClientRect()
        // 扣掉目前位移，否則會追著自己跑而抖動
        x((e.clientX - (r.left - gsap.getProperty(el, 'x') + r.width / 2)) * 0.3)
        y((e.clientY - (r.top - gsap.getProperty(el, 'y') + r.height / 2)) * 0.3)
      }
      const leave = () => { x(0); y(0) }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      }
    })
  },
  unmounted: (el) => el._mm.revert(),
}
