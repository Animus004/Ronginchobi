import '../album-spreads.css'

export default function AlbumSpread({ tone, center, left, right, from, to, departure = 'left' }) {
  return (
    <div className="chapter-album" data-album-reel={tone} aria-hidden="true">
      <div className="chapter-album-stage" data-album-stage="">
        <div className="chapter-album-wash" />
        {[['left', left, -9], ['right', right, 9]].map(([side, src, angle]) => (
          <div
            key={side}
            className="chapter-album-print chapter-album-side"
            data-album-side={side}
            data-print-from={side === departure ? to : undefined}
            data-release-angle={side === departure && to ? angle : undefined}
          >
            <img src={src} alt="" loading="lazy" decoding="async" />
          </div>
        ))}
        <div
          className="chapter-album-print chapter-album-center"
          data-album-center=""
          data-print-to={from}
          data-print-from={departure === 'center' ? to : undefined}
          data-release-angle={from || departure === 'center' ? -4 : undefined}
        >
          <img src={center} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </div>
  )
}
