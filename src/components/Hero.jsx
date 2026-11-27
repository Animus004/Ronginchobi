import { MapPin } from 'lucide-react'
import { useLang } from '../context/LangContext'
import { Alpona, AlponaCorner } from './Alpona'

export default function Hero() {
  const { t } = useLang()
  return (
    <section data-chapter="hero" aria-labelledby="hero-title">
      <div className="hero shell">
        <div className="hero-content">
          <p className="eyebrow"><span />{t.heroKicker}</p>
          <h1 id="hero-title">
            {t.heroFirst}<br />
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
          <div className="hero-frame">
            <img src="/media/bengali-wedding.webp" width="1000" height="1500" alt={t.heroAlt} fetchPriority="high" />
          </div>
          <AlponaCorner className="hero-corner" />
          <figcaption><Alpona />{t.cinemaBrand}</figcaption>
        </figure>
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
