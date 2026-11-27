import gsap from 'gsap'

// Each knot sits at the point where its chapter reaches the reading position.
const knots = {
  hero: 'M0 -7 Q8 0 0 7 Q-8 0 0 -7Z',
  heritage: 'M0 6 Q-9 5 -6 -2 Q-2 -2 0 3 Q2 -2 6 -2 Q9 5 0 6Z M0 2 Q-4 -3 0 -8 Q4 -3 0 2Z',
  services: 'M0 -8 L5 0 0 8 -5 0Z M-2 0 H2',
  gallery: 'M0 -7 Q6 -3 2 0 Q6 4 0 7 Q-6 4 -2 0 Q-6 -3 0 -7Z',
  quote: 'M0 -7 Q-7 -4 0 0 Q7 4 0 7 Q-7 4 0 0 Q7 -4 0 -7Z',
  contact: 'M0 -7 Q3 -3 2 -2 Q6 -3 7 0 Q4 4 2 2 Q4 6 0 7 Q-4 6 -2 2 Q-6 4 -7 0 Q-6 -3 -2 -2 Q-4 -6 0 -7Z',
}

export default function ScrollThread() {
  return <div className="scroll-thread" aria-hidden="true">
    <svg className="thread-track" width="100%" height="100%"><line x1="50%" y1="0" x2="50%" y2="100%" /></svg>
    <div className="thread-ink">
      <svg width="100%" height="100%"><line x1="50%" y1="0" x2="50%" y2="100%" /></svg>
    </div>
    {Object.entries(knots).map(([chapter, path]) => <svg key={chapter} data-knot={chapter} className="thread-knot" viewBox="-10 -10 20 20">
      <path d={path} />
    </svg>)}
  </div>
}

export function connectThread(root, chapters) {
  const thread = root.querySelector('.scroll-thread')
  const markers = chapters.map((section) => thread.querySelector(`[data-knot="${section.dataset.chapter}"]`))
  let stops = []
  let active = -1
  function mark(progress) {
    const index = stops.findLastIndex((stop) => stop <= progress + 0.00001)
    if (index === active) return
    markers[active]?.removeAttribute('data-current')
    markers[index]?.setAttribute('data-current', '')
    active = index
  }
  gsap.fromTo(thread.querySelector('.thread-ink'), { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: {
      start: 0, end: 'max', scrub: true,
      onRefresh(self) {
        const readingLine = window.innerHeight * 0.42
        stops = chapters.map((section, index) => {
          const offset = section.getBoundingClientRect().top + window.scrollY - readingLine
          const stop = index === 0 ? 0 : gsap.utils.clamp(0, 1, offset / Math.max(1, self.end))
          markers[index].style.top = `${stop * 100}%`
          return stop
        })
        mark(self.progress)
      },
      onUpdate: (self) => mark(self.progress),
    },
  })
}
