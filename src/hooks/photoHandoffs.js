import { ScrollTrigger } from 'gsap/ScrollTrigger'

// The flight and its crop use fixed-size layers. Only their transforms change
// on scroll, including when the source and destination use different crops.
const layerWidth = 320
const layerHeight = 240
const mix = (a, b, t) => a + (b - a) * t
const pixels = (value) => parseFloat(value) || 0
const smooth = (value) => value * value * (3 - 2 * value)
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const framePhoto = (frame) => frame?.matches('img') ? frame : frame?.querySelector('img')

function measureFrame(frame, scroll, stageTop) {
  const rect = frame.getBoundingClientRect()
  const width = frame.offsetWidth
  const height = frame.offsetHeight
  const photo = framePhoto(frame)
  const style = getComputedStyle(frame)
  const photoStyle = getComputedStyle(photo)
  const stage = frame.closest('.album-playing .album-stage, [data-album-stage]')
  const rail = frame.closest('[data-print-rail]')
  const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform)
  const position = photoStyle.objectPosition.split(' ').map(pixels)
  let top = rect.top + scroll
  if (stage) {
    const release = stage.parentElement.getBoundingClientRect().bottom + scroll - stage.offsetHeight
    top = (stageTop ?? release) + frame.offsetTop
  } else if (rail) {
    // The entry flight targets the print's resting position before it sticks.
    top = rail.getBoundingClientRect().top + scroll
  }
  return {
    x: stage ? stage.getBoundingClientRect().left + frame.offsetLeft + width / 2 : rect.left + rect.width / 2,
    y: top + (stage || rail ? height : rect.height) / 2,
    width, height,
    angle: stage ? Number(frame.dataset.releaseAngle ?? -9) : Math.atan2(matrix.b, matrix.a) * 180 / Math.PI,
    left: pixels(style.paddingLeft) + pixels(style.borderLeftWidth),
    right: pixels(style.paddingRight) + pixels(style.borderRightWidth),
    top: pixels(style.paddingTop) + pixels(style.borderTopWidth),
    bottom: pixels(style.paddingBottom) + pixels(style.borderBottomWidth),
    cropX: position[0] / 100,
    cropY: position[1] / 100,
  }
}

function draw(flight, scroll) {
  const { from, to, start, end, node, crop, image } = flight
  const progress = (scroll - start) / (end - start)
  const t = smooth(progress)
  const arc = Math.sin(Math.PI * t)
  // Follow the edge of the service cards before opening into the centre.
  const across = flight.fromRail ? smooth(clamp((progress - 0.42) / 0.58, 0, 1)) : t
  const width = mix(from.width, to.width, across)
  const height = mix(from.height, to.height, across)
  const laneAmount = flight.lane ? smooth(Math.min(1, progress / 0.16, (1 - progress) / 0.2)) : 0
  const x = mix(mix(from.x, to.x, across), flight.lane?.x ?? 0, laneAmount)
  const y = mix(from.y - start, to.y - end, t) - 28 * arc
  const angle = mix(from.angle, to.angle, t) - 4 * arc
  const left = mix(from.left, to.left, t)
  const top = mix(from.top, to.top, t)
  const innerWidth = width - left - mix(from.right, to.right, t)
  const innerHeight = height - top - mix(from.bottom, to.bottom, t)
  const ratio = image.naturalWidth / image.naturalHeight
  const fittedWidth = Math.max(innerWidth, innerHeight * ratio)
  const fittedHeight = fittedWidth / ratio
  const offsetX = (innerWidth - fittedWidth) * mix(from.cropX, to.cropX, t)
  const offsetY = (innerHeight - fittedHeight) * mix(from.cropY, to.cropY, t)
  const tuck = mix(1 - flight.tuck * arc, (flight.lane?.width ?? width) / width, laneAmount)

  node.style.transform = `translate3d(${x - layerWidth / 2}px,${y - layerHeight / 2}px,0) rotate(${angle}deg) scale(${width / layerWidth * tuck},${height / layerHeight * tuck})`
  crop.style.transform = `translate3d(${left * layerWidth / width}px,${top * layerHeight / height}px,0) scale(${innerWidth / width},${innerHeight / height})`
  image.style.transform = `translate3d(${offsetX * layerWidth / innerWidth}px,${offsetY * layerHeight / innerHeight}px,0) scale(${fittedWidth / innerWidth},${fittedWidth * layerHeight / (innerHeight * layerWidth)})`
}

export function connectPhotoHandoffs(page) {
  const flights = Array.from(page.querySelectorAll('[data-photo-flight]'), node => ({
    node, chapter: node.dataset.photoFlight,
    crop: node.querySelector('.photo-flight-crop'),
    image: node.querySelector('img'),
  }))

  function render(scroll) {
    for (const flight of flights) {
      const before = flight.ready && scroll < flight.end
      const departing = flight.ready && scroll >= flight.start
      flight.target?.toggleAttribute('data-print-pending', Boolean(before))
      flight.source?.toggleAttribute('data-print-departed', Boolean(departing))
      flight.node.hidden = !(before && departing)
      if (!flight.node.hidden) draw(flight, scroll)
    }
  }

  const trigger = ScrollTrigger.create({
    start: 0, end: 'max',
    onRefresh(self) {
      const scroll = self.scroll()
      const height = window.innerHeight
      let landing = 0
      for (const flight of flights) {
        const { image, chapter } = flight
        const source = page.querySelector(`[data-print-from="${chapter}"]`)
        const target = page.querySelector(`[data-print-to="${chapter}"]`)
        if (source !== flight.source) flight.source?.removeAttribute('data-print-departed')
        if (target !== flight.target) flight.target?.removeAttribute('data-print-pending')
        flight.source = source
        flight.target = target
        flight.ready = false
        const sourcePhoto = framePhoto(source)
        const targetPhoto = framePhoto(target)
        // Gallery filters and catalog changes can replace the landing card.
        // Leave the real card visible while the matching flight image loads.
        if (!source?.offsetWidth || !target?.offsetWidth || !sourcePhoto?.src || sourcePhoto.src !== targetPhoto?.src) continue
        if (image.src !== sourcePhoto.src) image.src = sourcePhoto.src
        if (!image.complete || !image.naturalWidth) continue
        flight.from = measureFrame(source, scroll)
        flight.to = measureFrame(target, scroll)
        const reel = source.closest('.album-playing, [data-album-reel]')
        const rail = source.closest('[data-print-rail]')
        const targetRail = target.closest('[data-print-rail]')
        let launch = reel
          ? reel.getBoundingClientRect().bottom + scroll - height
          : Math.min(flight.from.y - height * 0.42, flight.to.y - height * 0.89)
        let finish = flight.to.y - height * 0.59
        flight.fromRail = Boolean(rail)
        if (rail) {
          const sourceBottom = rail.getBoundingClientRect().bottom + scroll
          const stage = target.closest('[data-album-stage]')
          const spread = stage.parentElement
          const stageInset = pixels(getComputedStyle(stage).top)
          const stageStart = spread.getBoundingClientRect().top + scroll - stageInset
          // Join the album before its side prints fan out.
          finish = stageStart + (spread.offsetHeight - stage.offsetHeight) * 0.34
          launch = sourceBottom - flight.from.height - pixels(getComputedStyle(source).top)
          flight.from.y = sourceBottom - flight.from.height / 2
          flight.to = measureFrame(target, scroll, finish + stageInset)
        }
        flight.start = Math.max(landing, launch, 0)
        flight.end = Math.min(self.end, rail ? finish : Math.max(flight.start + height * 0.16, finish))
        if (targetRail) {
          const bounds = targetRail.getBoundingClientRect()
          flight.to.y = clamp(flight.end + pixels(getComputedStyle(target).top),
            bounds.top + scroll, bounds.bottom + scroll - flight.to.height) + flight.to.height / 2
        }
        flight.ready = flight.start < flight.end
        if (flight.ready) landing = flight.end
        flight.tuck = rail ? 0 : window.innerWidth < 768 ? 0.38 : 0.15
        flight.lane = null
        if (chapter === 'services') {
          const copy = page.querySelector('.heritage-copy')
          const lane = pixels(getComputedStyle(copy).paddingRight)
          if (lane) flight.lane = { x: copy.getBoundingClientRect().right - lane / 2, width: lane * 0.85 }
        }
      }
      render(scroll)
    },
    onUpdate: self => render(self.scroll()),
  })

  return () => {
    trigger.kill()
    for (const { source, target, node } of flights) {
      source?.removeAttribute('data-print-departed')
      target?.removeAttribute('data-print-pending')
      node.hidden = true
    }
  }
}
