import { useEffect, useRef, useState } from 'react'
import { ImageOff, Play, X } from 'lucide-react'
import { galleryCategories, localize } from '../data/translations'
import { useLang } from '../context/LangContext'
import { imageSource, videoSource } from '../lib/media'
import { photoFrame } from '../lib/photoFrames'
import { albumPrints } from './AlbumPrints'
import AlbumSpread from './AlbumSpread'
import SectionHeading from './SectionHeading'
import { useGalleryMotion } from '../hooks/albumMotion'
import '../gallery-frames.css'

function GalleryImage({ item, alt, featured = false }) {
  const [failed, setFailed] = useState(false)
  const src = imageSource(item.image_url)
  if (!src || failed) return <span className="image-placeholder" aria-hidden="true"><ImageOff size={36} strokeWidth={1} /></span>
  return <img src={src} alt={alt} loading={featured ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
}

function StoryDialog({ item, onClose }) {
  const { lang, t } = useLang()
  const dialog = useRef(null)
  const [play, setPlay] = useState(false)
  const title = localize(item, 'title', lang)
  const video = videoSource(item.embed_url)

  useEffect(() => {
    const node = dialog.current
    if (!node.open) node.showModal()
    // The dialog remains open across Strict Mode's effect replay and closes through its native controls.
  }, [])

  return (
    <dialog ref={dialog} className="story-dialog" data-lenis-prevent aria-labelledby="story-title" onClose={onClose} onClick={(event) => {
      if (event.target === event.currentTarget) {
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close()
      }
    }}>
      <button type="button" className="icon-button dialog-close" aria-label={t.close} onClick={() => dialog.current.close()} autoFocus><X /></button>
      <div className="story-media">
        {play && video ? <iframe src={video.embed} title={title} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> : (
          <div className="story-photo photo-matte" data-photo-frame={photoFrame(imageSource(item.image_url), item.category)}>
            <div className="photo-opening"><GalleryImage item={item} alt={title} /></div>
          </div>
        )}
        {!play && video && <button className="button button-primary play-button" type="button" onClick={() => setPlay(true)}><Play size={18} />{t.playFilm}</button>}
      </div>
      <div className="story-content">
        <p className="eyebrow">{t[item.category]} {localize(item, 'location', lang) && `· ${localize(item, 'location', lang)}`}</p>
        <h3 id="story-title">{title}</h3>
        <p>{localize(item, 'description', lang)}</p>
        {video && <a className="text-link" href={video.page} target="_blank" rel="noreferrer">{t.openVideo}</a>}
      </div>
    </dialog>
  )
}

export default function GallerySection({ items }) {
  const { lang, t } = useLang()
  const [filter, setFilter] = useState('all')
  const [story, setStory] = useState(null)
  const scope = useRef(null)
  const opener = useRef(null)
  const visibleItems = items.filter((item) => filter === 'all' || item.category === filter)
  const lead = visibleItems.find((item) => imageSource(item.image_url) === albumPrints.gallery)
    || visibleItems.find((item) => imageSource(item.image_url))
  const coastalCard = visibleItems.find((item) => imageSource(item.image_url) === albumPrints.contact)
  const leadImage = lead ? imageSource(lead.image_url) : ''
  const leadInCenter = leadImage === albumPrints.mustard
  const entryLeft = leadInCenter ? albumPrints.gallery : (leadImage || albumPrints.gallery)
  const entryRight = [albumPrints.contact, albumPrints.quote, albumPrints.gallery].find((src) => src !== entryLeft && src !== albumPrints.mustard)
  const remainingItems = visibleItems.filter((item) => item !== lead)
  useGalleryMotion(scope, visibleItems.map((item) => `${item.id}:${item.image_url}`).join('|'))

  function renderCard(item) {
    const title = localize(item, 'title', lang)
    const frame = photoFrame(imageSource(item.image_url), item.category)
    const isLead = item === lead
    const isCoastalCard = item === coastalCard
    return <button type="button" className="gallery-card" key={item.id} data-photo-frame={frame} data-parallax-card={isLead || isCoastalCard ? undefined : ''} aria-label={`${t.openStory}: ${title}`} onClick={(event) => {
      opener.current = event.currentTarget
      setStory(item)
    }}>
      <span className="gallery-photo photo-matte" data-photo-frame={frame} data-print-to={isLead ? 'gallery' : undefined} data-print-from={isCoastalCard ? 'olive' : undefined}>
        <span className="photo-opening"><GalleryImage key={item.image_url} item={item} alt="" featured={isLead || isCoastalCard} /></span>
      </span>
      <span className="gallery-overlay">
        <span className="eyebrow">{t[item.category]} {localize(item, 'location', lang) && `· ${localize(item, 'location', lang)}`}</span>
        <strong>{title}</strong>
      </span>
      {videoSource(item.embed_url) && <span className="gallery-play"><Play size={18} aria-hidden="true" /></span>}
    </button>
  }

  return (
    <>
      <AlbumSpread tone="mustard" center={albumPrints.mustard} left={entryLeft} leftFrame={leadInCenter ? undefined : photoFrame(entryLeft, lead?.category)} right={entryRight} from="mustard" to={leadImage ? 'gallery' : undefined} departure={leadInCenter ? 'center' : 'left'} />
      <section className="gallery-section section" id="gallery" data-chapter="gallery" aria-labelledby="gallery-title">
        <div className="shell" ref={scope}>
          <div className={lead ? 'chapter-photo-intro gallery-photo-intro' : undefined}>
            {lead && renderCard(lead)}
            <div className="gallery-heading">
              <SectionHeading id="gallery-title" motif="garland" kicker={t.galleryKicker} title={t.galleryTitle} accent={t.galleryAccent}>{t.galleryIntro}</SectionHeading>
              <div className="filters" role="group" aria-label={t.category}>
                {['all', ...galleryCategories].map((category) => <button className="chip" key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{t[category]}</button>)}
              </div>
            </div>
          </div>
          {(remainingItems.length > 0 || !visibleItems.length) && <div className={`gallery-grid ${filter === 'all' && remainingItems.length >= 3 ? 'gallery-mosaic' : ''}`}>
            {remainingItems.map(renderCard)}
            {!visibleItems.length && <p className="empty-state" role="status">{t.emptyGallery}</p>}
          </div>}
          {items.some((item) => imageSource(item.image_url).startsWith('/media/')) && <p className="gallery-note">{t.sampleGallery}</p>}
        </div>
        {story && <StoryDialog key={story.id} item={story} onClose={() => {
          setStory(null)
          opener.current?.focus()
        }} />}
      </section>
      <AlbumSpread tone="leaf" center={albumPrints.contact} left={albumPrints.gallery} right={albumPrints.quote} from="olive" to="quote" departure="right" />
    </>
  )
}
