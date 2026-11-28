import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
gsap.ticker.lagSmoothing(0)

export const motionAllowed = '(prefers-reduced-motion: no-preference)'

// Measure stationary chapter containers. Animate only their descendants.
export function createChapterHandoffs(chapters) {
  for (let index = 1; index < chapters.length; index++) {
    const incoming = chapters[index]
    const outgoing = chapters[index - 1].querySelectorAll('[data-chapter-exit]')
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: incoming, start: 'clamp(top 98%)', end: 'clamp(top 42%)', scrub: true,
      },
    })
    if (outgoing.length) timeline.to(outgoing, { y: -14, opacity: 0.78, duration: 0.75 }, 0)
    timeline.fromTo(incoming.querySelector('[data-chapter-enter]'),
      { y: 26, opacity: 0.72 }, { y: 0, opacity: 1, duration: 0.8 }, 0.12)
    timeline.fromTo(incoming.querySelector('[data-chapter-detail]'),
      { y: 15, opacity: 0.8 }, { y: 0, opacity: 1, duration: 0.66 }, 0.34)
  }
}

export function useGalleryMotion(scope, itemsKey) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add(`${motionAllowed} and (min-width: 768px)`, () => {
      for (const card of scope.current.querySelectorAll('[data-parallax-card]')) {
        const image = card.querySelector('img')
        if (image) gsap.fromTo(image, { yPercent: -3 }, {
          yPercent: 3, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
    })
    return () => media.revert()
  }, [scope, itemsKey])
}
