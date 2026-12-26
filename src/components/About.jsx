import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_LINES = [
  "I'm a student at Marwadi University",
  'and an aspiring software developer',
  'who enjoys learning new technologies',
  'and building practical projects.',
  "I'm focused on programming fundamentals,",
  'software development and problem solving.',
]

export default function About({ hasPhoto, reducedMotion }) {
  const sectionRef = useRef(null)
  const linesRef = useRef([])
  const cardRef = useRef(null)

  useEffect(() => {
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.from(linesRef.current.filter(Boolean), {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      })

      if (cardRef.current) {
        gsap.from(cardRef.current, {
          y: 32,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative mx-auto max-w-6xl px-6 py-28 sm:py-36"
    >
      <div className="mb-12 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-blue-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
          About
        </span>
      </div>

      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="sr-only">About {PROFILE.name}</h2>
          <div className="space-y-2 text-2xl font-medium leading-snug tracking-tight text-white sm:text-4xl lg:text-[2.5rem]">
            {ABOUT_LINES.map((line, i) => (
              <div key={line} className="overflow-hidden">
                <p
                  ref={(el) => {
                    linesRef.current[i] = el
                  }}
                  className={
                    i === 0
                      ? 'bg-gradient-to-r from-white via-white to-blue-400 bg-clip-text text-transparent'
                      : 'text-zinc-200'
                  }
                >
                  {line}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div ref={cardRef} className="lg:col-span-4">
          <div className="glass-card relative overflow-hidden rounded-3xl p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-red-600/15 blur-3xl" />

            <div className="relative flex flex-col items-center text-center">
              {hasPhoto ? (
                <img
                  src="/photo.jpg"
                  alt={PROFILE.name}
                  className="h-36 w-36 rounded-2xl border border-white/15 object-cover"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-blue-600/20 to-red-600/20 text-3xl font-bold tracking-widest text-white">
                  {PROFILE.monogram}
                </div>
              )}

              <h3 className="mt-5 text-lg font-semibold text-white">
                {PROFILE.name}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">{PROFILE.university}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-blue-400">
                {PROFILE.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
