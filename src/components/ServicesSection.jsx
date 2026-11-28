import { Camera, Globe2, Landmark, Flower2, Utensils, Music2, Plus } from 'lucide-react'
import { pillars } from '../data/catalog'
import { localize } from '../data/translations'
import { useLang } from '../context/LangContext'
import SectionHeading from './SectionHeading'
import { ChapterPrint } from './AlbumPrints'

const icons = { cinema: Camera, digital: Globe2, venue: Landmark, decor: Flower2, catering: Utensils, rituals: Music2 }

export default function ServicesSection({ services, onChoose }) {
  const { lang, t } = useLang()
  return (
    <section className="section shell" id="services" data-chapter="services" aria-labelledby="services-title">
      <div className="service-layout">
        <SectionHeading id="services-title" motif="leaf" kicker={t.serviceKicker} title={t.serviceTitle} accent={t.serviceAccent}>{t.serviceIntro}</SectionHeading>
        <div className="service-print-rail" data-print-rail>
          <ChapterPrint to="services" from="mustard" />
        </div>
        <div className="service-grid" data-chapter-exit>
          {pillars.map((pillar) => {
            const Icon = icons[pillar.id]
            const items = services.filter((service) => service.pillar === pillar.id)
            return (
              <article className="service-card" key={pillar.id}>
                <span className="service-icon"><Icon size={22} strokeWidth={1.45} aria-hidden="true" /></span>
                <h3>{localize(pillar, 'title', lang)}</h3>
                <p>{localize(pillar, 'description', lang)}</p>
                {items.length > 0 && <details>
                  <summary>{t.seeOptions}<Plus size={15} aria-hidden="true" /></summary>
                  <ul>{items.map((service) => <li key={service.id}>{localize(service, 'title', lang)}</li>)}</ul>
                  <a href="#quote" onClick={() => onChoose(pillar.id)}>{t.addToQuote}</a>
                </details>}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
