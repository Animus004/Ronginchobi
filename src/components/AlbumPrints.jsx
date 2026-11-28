import { AlponaDivider } from './Alpona'

export const albumPrints = {
  heritage: '/media/gaye-holud.webp',
  services: '/media/gaye-holud.webp',
  gallery: '/media/rajbari-wedding.webp',
  quote: '/media/bengali-wedding.webp',
  contact: '/media/odisha-coast.webp',
}

export function ChapterPrint({ to }) {
  return <div className="chapter-print" data-print-to={to} aria-hidden="true">
    <img src={albumPrints[to]} alt="" decoding="async" loading="lazy" />
  </div>
}

export function PrintDeparture({ to }) {
  return <div className="print-departure" aria-hidden="true">
    <AlponaDivider />
    <div className="chapter-print departure-print" data-print-from={to}>
      <img src={albumPrints[to]} alt="" decoding="async" loading="lazy" />
    </div>
  </div>
}

export function PhotoLayer() {
  return <div className="photo-layer" data-photo-layer="" aria-hidden="true">
    {Object.entries(albumPrints).map(([chapter, src]) => (
      <div className="photo-flight" key={chapter} data-photo-flight={chapter} hidden>
        <div className="photo-flight-crop"><img src={src} alt="" decoding="async" /></div>
      </div>
    ))}
  </div>
}
