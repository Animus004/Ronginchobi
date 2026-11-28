import { useEffect, useLayoutEffect, useRef } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../context/LangContext'
import { createAlbumSpreads, createChapterHandoffs, motionAllowed } from '../hooks/albumMotion'
import { connectPhotoHandoffs } from '../hooks/photoHandoffs'
import { connectMotifJourney } from '../hooks/motifJourney'
import { MotifCarrier } from './MotifJourney'
import { useChapterAnchors } from '../hooks/useChapterAnchors'
import ScrollThread, { connectThread } from './ScrollThread'
import { PhotoLayer } from './AlbumPrints'

export default function SmoothScroll({ children, catalog }) {
  const root = useRef(null)
  const engine = useRef(null)
  const refresh = useRef(null)
  const { lang } = useLang()
  const { followAnchor, refreshAnchor } = useChapterAnchors(engine)

  useLayoutEffect(() => {
    const page = root.current
    const chapters = [...page.querySelectorAll('[data-chapter]')]
    const media = gsap.matchMedia()
    const thread = gsap.context(() => connectThread(page, chapters), page)
    media.add(motionAllowed, () => {
      const lenis = new Lenis({ autoRaf: false, syncTouch: false, anchors: false })
      engine.current = lenis
      const tick = (seconds) => lenis.raf(seconds * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      createChapterHandoffs(chapters)
      createAlbumSpreads(page)
      const disconnectMotifs = connectMotifJourney(page)
      const disconnectPhotos = connectPhotoHandoffs(page)
      for (const frame of page.querySelectorAll('[data-frame-depth]')) {
        gsap.fromTo(frame, { y: -7 }, {
          y: 7, ease: 'none',
          scrollTrigger: { trigger: frame.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }
      return () => {
        disconnectPhotos()
        disconnectMotifs()
        gsap.ticker.remove(tick)
        lenis.destroy()
        engine.current = null
      }
    })

    // Coalesce layout events on the same GSAP clock. Observe chapter boxes so
    // a change above the reader is measured even if total page height is stable.
    const job = gsap.delayedCall(0.08, () => {
      ScrollTrigger.refresh()
      refreshAnchor()
    }).pause()
    let mounted = true
    const schedule = () => { if (mounted) job.restart(true) }
    refresh.current = schedule
    const observer = new ResizeObserver(schedule)
    for (const section of chapters) observer.observe(section)
    observer.observe(page.querySelector('header'))
    const gallery = new MutationObserver(schedule)
    gallery.observe(page.querySelector('#gallery'), {
      childList: true, subtree: true, attributes: true, attributeFilter: ['data-print-to', 'data-print-from'],
    })
    page.addEventListener('load', schedule, true)
    page.addEventListener('error', schedule, true)
    document.fonts?.ready.then(schedule)
    document.fonts?.addEventListener('loadingdone', schedule)
    schedule()

    return () => {
      mounted = false
      refresh.current = null
      job.kill()
      observer.disconnect()
      gallery.disconnect()
      page.removeEventListener('load', schedule, true)
      page.removeEventListener('error', schedule, true)
      document.fonts?.removeEventListener('loadingdone', schedule)
      media.revert()
      thread.revert()
    }
  }, [refreshAnchor])

  useEffect(() => { refresh.current?.() }, [catalog, lang])

  return <div ref={root} onClick={followAnchor}>
    <PhotoLayer />
    <ScrollThread />
    <MotifCarrier />
    {children}
  </div>
}
