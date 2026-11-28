export const albumPrints = {
  heritage: '/media/gaye-holud.webp',
  mustard: '/media/gaye-holud.webp',
  gallery: '/media/rajbari-wedding.webp',
  quote: '/media/bengali-wedding.webp',
  contact: '/media/odisha-coast.webp',
}

const flightKeys = ['heritage', 'mustard', 'gallery', 'olive', 'quote']

export function ChapterPrint({ to }) {
  return <div className="chapter-print" data-print-to={to} aria-hidden="true">
    <img src={albumPrints[to]} alt="" decoding="async" loading="lazy" />
  </div>
}

export function PhotoLayer() {
  return <div className="photo-layer" data-photo-layer="" aria-hidden="true">
    {flightKeys.map(chapter => (
      <div className="photo-flight" key={chapter} data-photo-flight={chapter} hidden>
        <div className="photo-flight-crop"><img alt="" decoding="async" /></div>
      </div>
    ))}
  </div>
}
