import { WeddingMotif } from './WeddingMotifs'

const sequence = ['footsteps', 'gaze', 'leaf', 'garland', 'sindoor']

export function MotifDock({ kind }) {
  return <span className="motif-dock" data-motif-dock={kind} aria-hidden="true">
    <WeddingMotif kind={kind} />
  </span>
}

export function MotifCarrier() {
  return <div className="motif-carrier" data-motif-carrier="" aria-hidden="true">
    {sequence.map(kind => <WeddingMotif key={kind} kind={kind} data-travel-motif={kind} />)}
  </div>
}
