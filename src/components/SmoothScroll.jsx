import { useEffect, useLayoutEffect, useRef } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Alpona } from './Alpona'

gsap.registerPlugin(ScrollTrigger)

export function useGalleryMotion(scope, key) {
  useLayoutEffect(() => {
    const motion = gsap.matchMedia(scope)
    motion.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      for (const card of scope.current.querySelectorAll('[data-parallax-card]')) {
        const photo = card.querySelector('img')
        if (!photo) continue
        gsap.fromTo(photo, { yPercent: -3 }, {
          yPercent: 3, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      }
    })
    ScrollTrigger.refresh()
    return () => motion.revert()
  }, [scope, key])
}

export default function SmoothScroll({ children }) {
  const scope = useRef(null)
  const progress = useRef(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let lenis
    const tick = (seconds) => lenis?.raf(seconds * 1000)
    function configure() {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = undefined
      if (!media.matches) return
      // Current Lenis uses syncTouch; smoothTouch describes the same native-touch intent on older versions.
      lenis = new Lenis({ smoothTouch: false, syncTouch: false, anchors: true, autoRaf: false })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
    }
    configure()
    media.addEventListener('change', configure)
    return () => {
      media.removeEventListener('change', configure)
      gsap.ticker.remove(tick)
      lenis?.destroy()
    }
  }, [])

  useLayoutEffect(() => {
    const motion = gsap.matchMedia(scope)
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-hero-enter]', { opacity: 0, y: 16 }, {
        opacity: 1, y: 0, duration: 0.72, stagger: 0.08, ease: 'power2.out',
      })
      for (const section of scope.current.querySelectorAll('[data-reveal]')) {
        gsap.fromTo(section, { opacity: 0.35, y: 22 }, {
          opacity: 1, y: 0, duration: 0.72, ease: 'power2.out',
          scrollTrigger: { trigger: section, start: 'top 91%', once: true },
        })
      }
    })
    const fill = gsap.to(progress.current, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true },
    })
    const resize = new ResizeObserver(() => ScrollTrigger.refresh())
    resize.observe(scope.current)
    return () => {
      resize.disconnect()
      fill.scrollTrigger?.kill()
      fill.revert()
      motion.revert()
    }
  }, [])

  return (
    <div ref={scope}>
      <div className="alpona-progress" aria-hidden="true">
        <Alpona />
        <div className="progress-track"><div ref={progress} className="progress-fill" /></div>
      </div>
      {children}
    </div>
  )
}
