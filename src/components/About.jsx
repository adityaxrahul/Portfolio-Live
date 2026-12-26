import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_LINES = [
  "I'm a student at Marwadi University",
  'and an aspiring software developer',
  'who enjoys learning new technologies',
  'and building practical projects.',
  "I'm focused on programming fundamentals,",
  'software development and problem solving.',
]

export default function About({ reducedMotion }) {
  const sectionRef = useRef(null)
  const linesRef = useRef([])
  const cardRef = useRef(null)
  const [photoError, setPhotoError] = useState(false)

  useEffect(() => {
    if (reducedMotion) return

    const isDesktop = window.innerWidth >= 768
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        {
          y: 20,
          opacity: 0.6,
          filter: isDesktop ? 'blur(8px)' : 'none',
        },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      )

      gsap.fromTo(
        linesRef.current.filter(Boolean),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      )

      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-surface z-[2] mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-gradient-to-r from-blue-500 to-violet-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
          About
        </span>
      </div>

      <SplitHeading
        text="Focused on craft & fundamentals"
        className="mb-12 text-3xl font-bold tracking-tight sm:text-5xl"
        reducedMotion={reducedMotion}
      />

      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="space-y-2 text-xl font-medium leading-snug tracking-tight sm:text-3xl lg:text-[2.25rem]">
            {ABOUT_LINES.map((line, i) => (
              <div key={line} className="overflow-hidden">
                <p
                  ref={(el) => {
                    linesRef.current[i] = el
                  }}
                  className={
                    i === 0
                      ? 'bg-gradient-to-r from-blue-500 via-violet-500 to-red-500 bg-clip-text text-transparent font-semibold'
                      : ''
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
              {!photoError ? (
                <img
                  src="/photo.jpg"
                  alt={PROFILE.name}
                  onError={() => setPhotoError(true)}
                  className="h-40 w-40 rounded-2xl border theme-border object-cover shadow-xl"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-2xl border theme-border bg-gradient-to-br from-blue-600/20 via-violet-600/20 to-red-600/20 font-heading text-3xl font-bold tracking-widest">
                  {PROFILE.monogram}
                </div>
              )}

              <h3 className="mt-5 text-lg font-semibold">{PROFILE.name}</h3>
              <p className="mt-1 text-sm theme-text-secondary">
                {PROFILE.university}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-violet-500">
                {PROFILE.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
