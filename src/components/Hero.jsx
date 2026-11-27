import { MapPin } from 'lucide-react'
import { useLang } from '../context/LangContext'
import { Alpona, AlponaCorner } from './Alpona'

export default function Hero() {
  const { t } = useLang()
  return (
    <>
      <section className="hero shell" aria-labelledby="hero-title">
        <div className="hero-content">
          <p className="eyebrow" data-hero-enter><span />{t.heroKicker}</p>
          <h1 id="hero-title" data-hero-enter>
            {t.heroFirst}<br />
            <em>{t.heroAccent}</em><br />
            {t.heroLast}
          </h1>
          <p className="hero-description" data-hero-enter>{t.heroCopy}</p>
          <div className="hero-actions" data-hero-enter>
            <a className="button button-primary" href="#quote">{t.heroPrimary}</a>
            <a className="button button-outline" href="#gallery">{t.heroSecondary}</a>
          </div>
        </div>
        <figure className="hero-figure" data-hero-enter>
          <Alpona className="hero-flower" />
          <div className="hero-frame">
            <img src="/media/bengali-wedding.webp" width="1000" height="1500" alt={t.heroAlt} fetchPriority="high" />
          </div>
          <AlponaCorner className="hero-corner" />
          <figcaption><Alpona />{t.cinemaBrand}</figcaption>
        </figure>
      </section>
      <div className="service-area">
        <ul className="shell">
          {['kolkata', 'bengal', 'odisha', 'destinations'].map((key, index) => (
            <li key={key}>{index === 0 ? <MapPin size={16} aria-hidden="true" /> : <Alpona />}{t[key]}</li>
          ))}
        </ul>
      </div>
    </>
  )
}
