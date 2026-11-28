import { MapPin } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useLang } from '../context/LangContext'
import { motionAllowed } from '../hooks/albumMotion'
import { photoFrame } from '../lib/photoFrames'
import { Alpona, AlponaCorner } from './Alpona'
import { MotifDock } from './MotifJourney'
import { albumPrints } from './AlbumPrints'

// Leave room for both languages and the opening portrait before pinning.
const albumMotionQuery = [
  `${motionAllowed} and (min-height: 46em)`,
  `${motionAllowed} and (min-width: 64em) and (min-height: 40em)`,
].join(', ')

export default function Hero() {
  const { t } = useLang()
  const reel = useRef(null)
  useLayoutEffect(() => {
    const scope = reel.current
    const media = gsap.matchMedia(scope)
    media.add(albumMotionQuery, () => {
      const stage = scope.querySelector('.album-stage')
      const portrait = scope.querySelector('.hero-figure')
      const copy = scope.querySelector('.hero-content')
      const actions = copy.querySelector('.hero-actions')
      scope.classList.add('album-playing')
      const timeline = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: scope,
          start: () => 'top ' + getComputedStyle(stage).top,
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: self => { actions.inert = self.progress > 0.32 },
        },
      })
      timeline.to(copy, { y: -35, opacity: 0, duration: 0.3 }, 0)
        .to('.hero-figure figcaption, .hero-flower, .hero-corner', { opacity: 0, duration: 0.26 }, 0.08)
        .to('.album-wash', { opacity: 1, duration: 0.42 }, 0.05)
        .to(portrait, {
          x: () => stage.clientWidth / 2 - portrait.offsetLeft - portrait.offsetWidth / 2,
          y: () => stage.clientHeight * 0.53 - portrait.offsetTop - portrait.offsetHeight / 2,
          rotation: -5,
          scale: () => Math.min(0.84, stage.clientWidth * 0.52 / portrait.offsetWidth),
          duration: 0.58,
        }, 0.12)
        .fromTo('.album-print', { scale: 0.68, opacity: 0, xPercent: i => i ? -65 : 65 },
          { scale: 1, opacity: 1, xPercent: 0, rotation: i => i ? 9 : -9, duration: 0.44 }, 0.52)
        .fromTo('.album-credit', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.62)
      return () => {
        scope.classList.remove('album-playing')
        actions.inert = false
      }
    })
    return () => media.revert()
  }, [])
  return (
    <section data-chapter="hero" aria-labelledby="hero-title">
      <div className="album-reel" ref={reel}>
        <div className="album-stage">
          <div className="album-wash" aria-hidden="true" />
          <div className="hero shell">
            <div className="hero-content">
              <p className="eyebrow"><MotifDock kind="footsteps" />{t.heroKicker}</p>
              <h1 id="hero-title">
                {t.heroFirst}{' '}<br />
                <em>{t.heroAccent}</em><br />
                {t.heroLast}
              </h1>
              <p className="hero-description">{t.heroCopy}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#quote">{t.heroPrimary}</a>
                <a className="button button-outline" href="#gallery">{t.heroSecondary}</a>
              </div>
            </div>
            <figure className="hero-figure">
              <span className="hero-flower" data-frame-depth><Alpona /></span>
              <div className="hero-frame photo-matte" data-photo-frame={photoFrame(albumPrints.quote)}>
                <img className="photo-opening" src={albumPrints.quote} width="1000" height="1500" alt={t.heroAlt} fetchPriority="high" />
              </div>
              <AlponaCorner className="hero-corner" />
              <figcaption><Alpona />{t.cinemaBrand}</figcaption>
            </figure>
          </div>
          <div className="album-spread" aria-hidden="true">
            <div className="album-print photo-matte" data-photo-frame={photoFrame(albumPrints.heritage)} data-print-from="heritage">
              <div className="photo-opening"><img src={albumPrints.heritage} alt="" /></div>
            </div>
            <div className="album-print photo-matte" data-photo-frame={photoFrame(albumPrints.gallery)}>
              <div className="photo-opening"><img src={albumPrints.gallery} alt="" /></div>
            </div>
            <p className="album-credit">{t.cinemaBrand}</p>
          </div>
        </div>
      </div>
      <div className="service-area">
        <ul className="shell" data-chapter-exit>
          {['kolkata', 'bengal', 'odisha', 'destinations'].map((key, index) => (
            <li key={key}>{index === 0 ? <MapPin size={16} aria-hidden="true" /> : <Alpona />}{t[key]}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
