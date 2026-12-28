import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const FINE_POINTER = `${MOTION_OK} and (hover: hover) and (pointer: fine)`
export { gsap, ScrollTrigger }
