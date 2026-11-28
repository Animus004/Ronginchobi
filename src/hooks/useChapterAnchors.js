import { useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import gsap from 'gsap'

export function landingPosition(target) {
  const page = document.documentElement
  const padding = parseFloat(getComputedStyle(page).scrollPaddingTop) || 0
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
  const top = target.getBoundingClientRect().top + window.scrollY - padding - margin
  return Math.round(gsap.utils.clamp(0, page.scrollHeight - page.clientHeight, top))
}

export function useChapterAnchors(engine) {
  const landing = useRef(null)
  const job = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()

  const move = useCallback((position, immediate) => {
    if (engine.current) {
      engine.current.resize()
      engine.current.scrollTo(position, { immediate, duration: 0.85 })
    } else {
      window.scrollTo({ top: position, behavior: 'instant' })
    }
  }, [engine])

  const refreshAnchor = useCallback(() => {
    const current = landing.current
    if (!current?.target.isConnected) return
    const next = landingPosition(current.target)
    if (Math.abs(next - current.position) <= 1) return
    current.position = next
    move(next, engine.current?.isScrolling !== 'smooth')
  }, [engine, move])

  const jump = useCallback((target, immediate, focus) => {
    job.current?.kill()
    // Calculate after React closes the mobile menu or opens a quote pillar.
    job.current = gsap.delayedCall(0, () => {
      if (!target.isConnected) return
      if (focus) {
        target.tabIndex = -1
        target.focus({ preventScroll: true })
      }
      const position = landingPosition(target)
      landing.current = { target, position }
      move(position, immediate)
    })
  }, [move])

  useEffect(() => {
    function release() {
      landing.current = null
      job.current?.kill()
    }
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    for (const type of events) window.addEventListener(type, release, { passive: true, capture: true })
    return () => {
      release()
      for (const type of events) window.removeEventListener(type, release, true)
    }
  }, [])

  useEffect(() => {
    if (navigationType !== 'POP') return
    job.current?.kill()
    landing.current = null
    const target = document.getElementById(location.hash.slice(1))
    if (target) jump(target, true, false)
  }, [location.key, location.hash, navigationType, jump])

  function followAnchor(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href^="#"]')
    if (!link || link.target || link.hasAttribute('download')) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    if (location.hash !== link.hash) {
      navigate({ pathname: location.pathname, search: location.search, hash: link.hash }, { preventScrollReset: true })
    }
    jump(target, link.classList.contains('skip-link'), true)
  }

  return { followAnchor, refreshAnchor }
}
