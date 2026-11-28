import { MotifDock } from './MotifJourney'

export default function SectionHeading({ id, motif, kicker, title, accent, children, className = '' }) {
  return (
    <div className={`section-heading ${className}`}>
      <p className="eyebrow"><MotifDock kind={motif} />{kicker}</p>
      <h2 id={id} data-chapter-enter>{title} <em>{accent}</em></h2>
      {children && <p className="section-intro" data-chapter-detail>{children}</p>}
    </div>
  )
}
