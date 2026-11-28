import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
gsap.ticker.lagSmoothing(0)

export const motionAllowed = '(prefers-reduced-motion: no-preference)'

export function createAlbumSpreads(page) {
  for (const reel of page.querySelectorAll('[data-album-reel]')) {
    const stage = reel.querySelector('[data-album-stage]')
    const wash = stage.querySelector('.chapter-album-wash')
    const center = stage.querySelector('[data-album-center]')
    const sides = stage.querySelectorAll('[data-album-side]')
    const timeline = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: reel,
        start: () => 'top ' + getComputedStyle(stage).top,
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
    // A print arriving from another chapter is positioned by the shared flight.
    if (center.hasAttribute('data-print-to')) {
      gsap.fromTo(wash, { opacity: 0 }, {
        opacity: 1, ease: 'none',
        scrollTrigger: {
          trigger: reel, start: 'top 72%', end: () => 'top ' + getComputedStyle(stage).top, scrub: true,
        },
      })
      timeline.set(center, { rotation: -4 }, 0)
    } else {
      timeline.fromTo(wash, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
        .fromTo(center, { xPercent: 24, yPercent: 8, scale: 0.78, rotation: 3 },
          { xPercent: 0, yPercent: 0, scale: 1, rotation: -4, duration: 0.55 }, 0)
    }
    timeline.fromTo(sides, {
        opacity: 0, scale: 0.72,
        xPercent: (_, side) => side.dataset.albumSide === 'left' ? 80 : -80,
        rotation: 0,
      }, {
        opacity: 1, scale: 1, xPercent: 0,
        rotation: (_, side) => side.dataset.albumSide === 'left' ? -9 : 9,
        duration: 0.44,
      }, 0.35)
      // Hold the open spread for the rest of the pinned scroll.
      .to({}, { duration: 0.21 })
  }
}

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
