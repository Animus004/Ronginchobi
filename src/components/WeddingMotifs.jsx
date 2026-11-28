const alta = '#8B1E24'
const vermilion = '#BC3732'
const brass = '#C59B27'
const brassEdge = '#805A24'
const silk = '#FBF5E8'
const kajal = '#30221F'

function Footprint() {
  return <g fill={alta}>
    <path d="M30 19c4 4 3 11-1 15-5 5-9 9-8 16 1 5-1 11-7 12-6 1-10-4-10-10 0-7 3-13 2-19-1-5-3-9 0-12 4-6 17-9 24-2Z" />
    <ellipse cx="28" cy="8" rx="5" ry="7" transform="rotate(12 28 8)" />
    <ellipse cx="18" cy="8" rx="3.4" ry="4.9" />
    <ellipse cx="11" cy="10" rx="2.9" ry="4" />
    <ellipse cx="5.4" cy="13.3" rx="2.4" ry="3.4" />
    <ellipse cx="1.3" cy="17.6" rx="1.9" ry="2.7" />
    <path d="M9 29q6-8 17-7M8 51q0 6 5 7" fill="none" stroke={silk} strokeWidth="1.6" />
  </g>
}

function AltaFootprints() {
  return <>
    <g data-motif-part="left-step"><g transform="translate(12 26) rotate(-9 15 30)"><Footprint /></g></g>
    <g data-motif-part="right-step"><g transform="translate(86 8) scale(-1 1) rotate(-7 15 30)"><Footprint /></g></g>
  </>
}

function Eyes({ lookRight }) {
  const shift = lookRight ? 2.5 : -2.5
  return <>
    <g fill={silk} stroke={kajal} strokeWidth="2.2">
      <path d="M2 21q11-11 23-1-12 9-23 1Z" />
      <path d="M35 20q12-10 23 1-11 8-23-1Z" />
    </g>
    <g fill={kajal} transform={`translate(${shift} 0)`}>
      <circle cx="13.5" cy="20" r="4.1" /><circle cx="46.5" cy="20" r="4.1" />
      <g fill={silk}><circle cx="14.5" cy="18.9" r="1.1" /><circle cx="47.5" cy="18.9" r="1.1" /></g>
    </g>
    <path d="M1 13q11-10 23-2m12 0q11-8 23 2" fill="none" stroke={kajal} strokeWidth={lookRight ? 2 : 3.3} />
  </>
}

function ShubhoDrishti() {
  return <>
    <g data-motif-part="first-gaze">
      <g transform="translate(7 13) rotate(7 30 20)">
        <Eyes lookRight />
        <circle cx="30" cy="8" r="3.4" fill={alta} />
        <path d="M23 5q2-1 3-4m8 0q1 3 3 4" fill="none" stroke={brassEdge} strokeWidth="1.5" />
      </g>
    </g>
    <g data-motif-part="second-gaze">
      <g transform="translate(33 48) rotate(-7 30 20)"><Eyes lookRight={false} /></g>
    </g>
  </>
}

function PaanPata() {
  return <g transform="rotate(-15 50 50)">
    <path d="M51 29q1-12 11-20" fill="none" stroke={brassEdge} strokeWidth="3.8" />
    <path d="M50 30C39 9 16 17 17 38c0 22 23 41 34 53 10-17 33-34 33-56 0-18-21-24-34-5Z"
      fill="#436045" stroke="#30452F" strokeWidth="2" />
    <g fill="none" stroke="#D8C98D" strokeWidth="1.75">
      <path d="M50 29q-6 24 1 57M49 40q-12-2-19-10m18 22q-17-5-24-16m25 28q-13-4-20-12M49 42q14-5 22-14M48 55q18-7 28-20M49 69q18-9 23-18" />
    </g>
  </g>
}

const flowers = [
  [23, 28], [25, 37], [27, 46], [30, 55], [34, 63], [40, 70], [48, 75],
  [56, 71], [62, 64], [67, 56], [71, 47], [74, 38], [76, 29],
]

function WeddingGarland() {
  return <>
    <path d="M19 15q3 4 4 13c5 26 9 40 25 48 16-9 23-29 28-47q1-9 6-14M22 24c4-14 47-15 55 0"
      fill="none" stroke={brassEdge} strokeWidth="2.2" />
    {flowers.map(([x, y], index) => {
      const red = index % 3 === 0
      return <g key={x} transform={`translate(${x} ${y}) rotate(${index * 13})`}>
        <path d="M0-5q4-4 5 1 5 0 3 4 2 4-3 4-1 5-5 2-4 3-5-2-5 0-3-4-2-4 3-4 1-5 5-1Z"
          fill={red ? alta : '#F7E8BE'} stroke={red ? alta : brassEdge} strokeWidth="1.1" />
        <circle r="1.7" fill={red ? '#E9BC64' : brass} />
      </g>
    })}
    <path d="m46 81-2 8m5-8v11m3-12 2 8" fill="none" stroke={brassEdge} strokeWidth="2" />
    <circle cx="49" cy="80" r="3" fill={brass} />
  </>
}

function SindoorKouto() {
  return <>
    <g transform="rotate(12 61 32)" stroke={brassEdge} strokeWidth="2">
      <path d="M36 33q4-12 20-14l1-4h7l1 4q14 2 20 14Z" fill="#DFB95D" />
      <ellipse cx="60.5" cy="32.5" rx="25" ry="4.2" fill="#AE8237" />
      <circle cx="60.5" cy="12" r="4" fill={brass} />
    </g>
    <path d="M21 52h53c-1 16-8 22-18 26v4H38v-4c-10-3-16-13-17-26Z"
      fill="#D8AB4F" stroke={brassEdge} strokeWidth="2.3" />
    <path d="M38 81h18l5 5q-13 5-29 0Z" fill={brass} stroke={brassEdge} strokeWidth="2" />
    <ellipse cx="47.5" cy="52" rx="26" ry="7" fill={alta} stroke={brassEdge} strokeWidth="2.3" />
    <path d="M26 52q8-3 16-10 4-4 9 0 6 5 18 10-22 6-43 0Z" fill={vermilion} />
    <path d="M25 62q22 10 45 0M34 71q8 5 18 5" fill="none" stroke="#F9E7B6" strokeWidth="2" />
  </>
}

const artwork = { footsteps: AltaFootprints, gaze: ShubhoDrishti, leaf: PaanPata, garland: WeddingGarland, sindoor: SindoorKouto }

export function WeddingMotif({ kind, ...props }) {
  const Drawing = artwork[kind]
  if (!Drawing) return null
  return <svg {...props} viewBox="0 0 100 100" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <Drawing />
  </svg>
}
