import { photoFrame } from '../lib/photoFrames'

export const albumPrints = {
  heritage: '/media/gaye-holud.webp',
  mustard: '/media/gaye-holud.webp',
  gallery: '/media/rajbari-wedding.webp',
  quote: '/media/bengali-wedding.webp',
  contact: '/media/odisha-coast.webp',
}

const flightKeys = ['heritage', 'mustard', 'gallery', 'olive', 'quote']

export function ChapterPrint({ to }) {
  const src = albumPrints[to]
  return <div className="chapter-print photo-matte" data-photo-frame={photoFrame(src)} data-print-to={to} aria-hidden="true">
    <div className="photo-opening"><img src={src} alt="" decoding="async" loading="lazy" /></div>
  </div>
}

export function PhotoLayer() {
  return <div className="photo-layer" data-photo-layer="" aria-hidden="true">
    {flightKeys.map(chapter => (
      <div className="photo-flight photo-matte" key={chapter} data-photo-flight={chapter} hidden>
        <div className="photo-flight-crop photo-opening"><img alt="" decoding="async" /></div>
      </div>
    ))}
  </div>
}
