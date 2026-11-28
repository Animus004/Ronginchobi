export const albumPrints = {
  heritage: '/media/gaye-holud.webp',
  services: '/media/gaye-holud.webp',
  mustard: '/media/gaye-holud.webp',
  gallery: '/media/rajbari-wedding.webp',
  quote: '/media/bengali-wedding.webp',
  contact: '/media/odisha-coast.webp',
}

export function ChapterPrint({ to, from }) {
  return <div className="chapter-print" data-print-to={to} data-print-from={from} aria-hidden="true">
    <img src={albumPrints[to]} alt="" decoding="async" loading="lazy" />
  </div>
}

export function PhotoLayer() {
  return <div className="photo-layer" data-photo-layer="" aria-hidden="true">
    {Object.keys(albumPrints).map(chapter => (
      <div className="photo-flight" key={chapter} data-photo-flight={chapter} hidden>
        <div className="photo-flight-crop"><img alt="" decoding="async" /></div>
      </div>
    ))}
  </div>
}
