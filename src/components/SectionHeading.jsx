import { Alpona } from './Alpona'

export default function SectionHeading({ id, kicker, title, accent, children, className = '' }) {
  return (
    <div className={`section-heading ${className}`} data-reveal>
      <p className="eyebrow"><Alpona />{kicker}</p>
      <h2 id={id}>{title} <em>{accent}</em></h2>
      {children && <p className="section-intro">{children}</p>}
    </div>
  )
}
