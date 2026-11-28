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
  const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform)
  const position = photoStyle.objectPosition.split(' ').map(pixels)
  let top = rect.top + scroll
  if (stage) {
    const release = stage.parentElement.getBoundingClientRect().bottom + scroll - stage.offsetHeight
    top = (stageTop ?? release) + frame.offsetTop
  }
  return {
    x: stage ? stage.getBoundingClientRect().left + frame.offsetLeft + width / 2 : rect.left + rect.width / 2,
    y: top + (stage ? height : rect.height) / 2,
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
  const { start, end, node, crop, image, track } = flight
  let from = { ...flight.from, y: flight.from.y - start }
  let to = { ...flight.to, y: flight.to.y - end }
  let progress = (scroll - start) / (end - start)
  const enteringTrack = track && scroll < track.enter
  if (track) {
    // Keep the miniature centred on the leading edge of the gold progress line.
    const marker = { ...track.marker, y: track.top + track.height * clamp(scroll / track.max, 0, 1) }
    if (enteringTrack) {
      to = marker
      progress = (scroll - start) / (track.enter - start)
    } else {
      from = marker
      progress = clamp((scroll - track.exit) / (end - track.exit), 0, 1)
    }
  }
  const t = smooth(progress)
  const arc = Math.sin(Math.PI * t)
  // Shrink before crossing the Heritage copy so its text stays readable.
  const size = enteringTrack ? smooth(Math.min(progress / 0.52, 1)) : t
  const across = enteringTrack ? smooth(clamp((progress - 0.28) / 0.72, 0, 1)) : t
  const width = mix(from.width, to.width, size)
  const height = mix(from.height, to.height, size)
  const x = mix(from.x, to.x, across)
  let y = mix(from.y, to.y, t) - 28 * arc
  if (enteringTrack && track.copy) {
    // On the split layout, curve under the Heritage text on the way to the rail.
    const leftEdge = x - width * 0.55
    const rightEdge = x + width * 0.55
    const approach = smooth(clamp((track.copy.right - leftEdge + 24) / 24, 0, 1))
    const clear = smooth(clamp((rightEdge - track.copy.left + 18) / 18, 0, 1))
    const safeY = track.copy.bottom - scroll + height * 0.6 + 6
    y = mix(y, Math.max(y, safeY), approach * clear)
  }
  const angle = mix(from.angle, to.angle, t) - 4 * arc
  const left = mix(from.left, to.left, size)
  const top = mix(from.top, to.top, size)
  const innerWidth = width - left - mix(from.right, to.right, size)
  const innerHeight = height - top - mix(from.bottom, to.bottom, size)
  const ratio = image.naturalWidth / image.naturalHeight
  const fittedWidth = Math.max(innerWidth, innerHeight * ratio)
  const fittedHeight = fittedWidth / ratio
  const offsetX = (innerWidth - fittedWidth) * mix(from.cropX, to.cropX, t)
  const offsetY = (innerHeight - fittedHeight) * mix(from.cropY, to.cropY, t)
  const tuck = track ? 1 : 1 - flight.tuck * arc

  node.style.transform = `translate3d(${x - layerWidth / 2}px,${y - layerHeight / 2}px,0) rotate(${angle}deg) scale(${width / layerWidth * tuck},${height / layerHeight * tuck})`
  crop.style.transform = `translate3d(${left * layerWidth / width}px,${top * layerHeight / height}px,0) scale(${innerWidth / width},${innerHeight / height})`
  image.style.transform = `translate3d(${offsetX * layerWidth / innerWidth}px,${offsetY * layerHeight / innerHeight}px,0) scale(${fittedWidth / innerWidth},${fittedWidth * layerHeight / (innerHeight * layerWidth)})`
}

export function connectPhotoHandoffs(page) {
  const thread = page.querySelector('.scroll-thread')
  const services = page.querySelector('[data-print-rail]')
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
      const rail = thread.getBoundingClientRect()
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
        flight.track = null
        const sourcePhoto = framePhoto(source)
        const targetPhoto = framePhoto(target)
        // Gallery filters and catalog changes can replace the landing card.
        // Leave the real card visible while the matching flight image loads.
        if (!source?.offsetWidth || !target?.offsetWidth || !sourcePhoto?.src || sourcePhoto.src !== targetPhoto?.src) continue
        flight.node.dataset.photoFrame = source.dataset.photoFrame ?? target.dataset.photoFrame
        if (image.src !== sourcePhoto.src) image.src = sourcePhoto.src
        if (!image.complete || !image.naturalWidth) continue
        flight.from = measureFrame(source, scroll)
        flight.to = measureFrame(target, scroll)
        const reel = source.closest('.album-playing, [data-album-reel]')
        const stage = target.closest('[data-album-stage]')
        let launch = reel
          ? reel.getBoundingClientRect().bottom + scroll - height
          : Math.min(flight.from.y - height * 0.42, flight.to.y - height * 0.89)
        let finish = flight.to.y - height * 0.59
        let stageStart
        if (stage) {
          const spread = stage.parentElement
          const stageInset = pixels(getComputedStyle(stage).top)
          stageStart = spread.getBoundingClientRect().top + scroll - stageInset
          // Join the album before its side prints fan out.
          finish = stageStart + (spread.offsetHeight - stage.offsetHeight) * 0.34
          launch = flight.from.y - height * 0.46
          flight.to = measureFrame(target, scroll, finish + stageInset)
        }
        flight.start = Math.max(landing, launch, 0)
        flight.end = Math.min(self.end, stage ? finish : Math.max(flight.start + height * 0.16, finish))
        flight.ready = flight.start < flight.end
        if (flight.ready) landing = flight.end
        flight.tuck = window.innerWidth < 768 ? 0.38 : 0.15
        if (chapter === 'mustard' && flight.ready) {
          const servicesTop = services.getBoundingClientRect().top + scroll
          const copy = page.querySelector('.heritage-copy').getBoundingClientRect()
          const enter = Math.min(stageStart - height * 0.28, clamp(servicesTop - height * 0.4,
            flight.start + height * 0.24, flight.start + height * 0.45))
          const width = rail.width <= 12 ? 17 : 28
          flight.track = {
            enter, exit: stageStart - height * 0.24,
            top: rail.top, height: rail.height, max: self.end,
            copy: copy.right < flight.from.x - flight.from.width / 2
              ? { left: copy.left, right: copy.right, bottom: copy.bottom + scroll }
              : null,
            marker: {
              x: Math.max(width / 2 + 2, rail.left + rail.width / 2),
              width, height: width * 0.72, angle: -7,
              left: 1.4, right: 1.4, top: 1.4, bottom: 2.2,
              cropX: flight.from.cropX, cropY: flight.from.cropY,
            },
          }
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
