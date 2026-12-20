import Lenis from 'lenis'
import { useSyncExternalStore } from 'react'
export const train = { progress: 0 }
export const mouse = { x: 0, y: 0 }
if (typeof window !== 'undefined')
  window.addEventListener('pointermove', e => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -((e.clientY / innerHeight) * 2 - 1) })

let lenis: Lenis | null = null
export function initScroll() {
  lenis = new Lenis({ lerp: 0.08 })
  const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf) }
  requestAnimationFrame(raf)
}
export const scrollToId = (id: string) => lenis ? lenis.scrollTo('#' + id) : document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

// Sargam layer (on by default, runs alongside the neuron pulses)
let sargamOn = true; const ss = new Set<() => void>()
export const sig = { v: 0 }
export const isSargam = () => sargamOn
export const toggleSargam = () => { sargamOn = !sargamOn; ss.forEach(f => f()) }
export const useSargam = () => useSyncExternalStore(f => { ss.add(f); return () => { ss.delete(f) } }, () => sargamOn)
