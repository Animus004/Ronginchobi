import { useLang } from '../context/LangContext'
import { photoFrame } from '../lib/photoFrames'
import { AlponaCorner } from './Alpona'
import { albumPrints } from './AlbumPrints'
import { MotifDock } from './MotifJourney'

export default function HeritageSection() {
  const { t } = useLang()
  return <section id="heritage" data-chapter="heritage" className="heritage-section" aria-labelledby="heritage-title">
    <div className="shell heritage-spread">
      <div className="heritage-plate photo-matte" data-photo-frame={photoFrame(albumPrints.heritage)} data-print-to="heritage" data-print-from="mustard">
        <div className="heritage-photo photo-opening">
          <img src={albumPrints.heritage} width="1000" height="750" loading="lazy" alt={t.heritageAlt} />
        </div>
        <span className="heritage-corner" data-frame-depth><AlponaCorner /></span>
      </div>
      <div className="heritage-copy">
        <p className="eyebrow"><MotifDock kind="gaze" />{t.heritage}</p>
        <h2 id="heritage-title" data-chapter-enter>{t.heritageTitle} <em>{t.heritageAccent}</em></h2>
        <p data-chapter-detail>{t.heritageCopy}</p>
      </div>
    </div>
  </section>
}
