import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { landingPosition } from './useChapterAnchors'

const mix = (from, to, amount) => from + (to - from) * amount
function ease(value) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function centerOf(dock, scroll) {
  const stage = dock.closest('.album-playing .album-stage')
  if (stage) {
    // The opening album can already be pinned and transformed during a refresh.
    // Offset coordinates recover its opening pose, including on a deep link.
    const reel = stage.parentElement.getBoundingClientRect()
    let x = reel.left + dock.offsetWidth / 2
    let y = reel.top + scroll + dock.offsetHeight / 2
    for (let node = dock; node && node !== stage; node = node.offsetParent) {
      x += node.offsetLeft
      y += node.offsetTop
    }
    return { x, y, pinned: true }
  }
  const rect = dock.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + scroll + rect.height / 2, pinned: false }
}

export function connectMotifJourney(page) {
  const carrier = page.querySelector('[data-motif-carrier]')
  const rail = page.querySelector('.scroll-thread')
  const stops = Array.from(page.querySelectorAll('[data-motif-dock]'), dock => ({
    dock, drawing: carrier.querySelector('[data-travel-motif="' + dock.dataset.motifDock + '"]'),
  }))
  const [left, right] = stops[0].drawing.querySelectorAll('[data-motif-part]')
  const [firstGaze, secondGaze] = stops[1].drawing.querySelectorAll('[data-motif-part]')
  let height, railX, railScale, readingLine

  function render(scroll) {
    const index = Math.max(0, stops.findLastIndex(stop => scroll >= stop.at))
    const current = stops[index]
    const next = stops[index + 1]
    let x = current.x, y = current.y - scroll, scale = 1, tilt = 0, blend = 0, arrival = 0
    if (next) {
      const length = next.at - current.at
      const distance = scroll - current.at
      // Keep the icon in place at both the reading position and the navbar's
      // anchor position. On a phone those can be a few hundred pixels apart.
      const dwell = Math.min(length * 0.65, Math.max(current.anchor - current.at,
        Math.min(length * 0.14, height * (index ? 0.18 : 0.12))))
      const settle = Math.min((length - dwell) * 0.8, Math.max(next.at - next.anchor,
        Math.min(length * 0.08, height * 0.09)))
      const travel = length - dwell - settle
      const release = Math.min(travel * 0.40, height * 0.44)
      const approach = Math.min(travel * 0.52, height * 0.68)
      const depart = ease((distance - dwell) / release)
      arrival = ease((distance - (length - approach - settle)) / approach)
      // Take the left margin between headings, giving the text and controls room.
      const startY = current.pinned ? current.y : current.y - Math.min(scroll, current.at + dwell)
      x = mix(mix(current.x, railX, depart), next.x, arrival)
      const railProgress = ease((distance - dwell - release) / (length - approach - settle - dwell - release))
      const railY = readingLine + height * 0.1 * railProgress
      y = mix(mix(startY, railY, depart), next.y - scroll, arrival)
      scale = mix(mix(1, railScale, depart), 1, arrival)
      tilt = 9 * Math.sin(Math.PI * depart) - 12 * Math.sin(Math.PI * arrival)
      blend = ease((distance - (length - approach - settle)) / (approach * 0.32))
    }
    carrier.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + tilt + 'deg) scale(' + scale + ')'
    stops.forEach((stop, i) => {
      stop.drawing.style.opacity = i === index ? 1 - blend : i === index + 1 ? blend : 0
    })

    // Two alta impressions stamp in sequence. Both pairs of eyes meet as the
    // reader approaches Shubho Drishti. These poses also run backwards on scroll.
    if (index === 0) {
      const stamp = ease(scroll / (height * 0.16))
      left.style.transform = 'scale(' + mix(0.91, 1, ease(stamp * 2)) + ')'
      right.style.opacity = mix(0.3, 1, stamp)
      right.style.transform = 'translateY(' + mix(-9, 0, stamp) + 'px) scale(' + mix(1.1, 1, stamp) + ')'
    }
    if (index <= 1) {
      const gaze = index === 0 ? arrival : 1
      const first = ease(gaze / 0.55)
      const second = ease((gaze - 0.28) / 0.65)
      firstGaze.style.opacity = first
      firstGaze.style.transform = 'translateX(' + mix(-10, 0, first) + 'px)'
      secondGaze.style.opacity = second
      secondGaze.style.transform = 'translateX(' + mix(10, 0, second) + 'px)'
    }
  }

  const journey = ScrollTrigger.create({
    start: 0, end: 'max',
    onRefresh(self) {
      const scroll = self.scroll()
      const bounds = rail.getBoundingClientRect()
      height = window.innerHeight
      readingLine = height * 0.42
      railX = bounds.left + bounds.width / 2
      railScale = Math.min(0.4, railX * 1.8 / stops[0].dock.offsetWidth)
      stops.forEach((stop, i) => {
        Object.assign(stop, centerOf(stop.dock, scroll))
        stop.at = i ? Math.min(self.end, Math.max(0, stop.y - readingLine)) : 0
        stop.anchor = i ? landingPosition(stop.dock.closest('[data-chapter]')) : 0
      })
      render(scroll)
      page.classList.add('motifs-travelling')
    },
    onUpdate(self) { if (height) render(self.scroll()) },
  })
  return () => {
    journey.kill()
    page.classList.remove('motifs-travelling')
  }
}
