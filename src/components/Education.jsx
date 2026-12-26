import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EDUCATION } from '../data'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

export default function Education({ reducedMotion }) {
  const sectionRef = useRef(null)
  const cardRef = useRef(null)

  useEffect(() => {
    if (reducedMotion || !cardRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 36,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="education"
      ref={sectionRef}
      className="section-surface z-[6] mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-gradient-to-r from-violet-500 to-blue-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
          Education
        </span>
      </div>

      <SplitHeading
        text="Academic Foundation"
        className="text-3xl font-bold tracking-tight sm:text-5xl"
        reducedMotion={reducedMotion}
      />

      <div
        ref={cardRef}
        className="glass-card relative mt-12 overflow-hidden rounded-3xl p-7 sm:p-10"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-violet-600/15 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border theme-border px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
              {EDUCATION.status}
            </span>
            <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-4xl">
              {EDUCATION.institution}
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed theme-text-secondary sm:text-base">
              {EDUCATION.focus}
            </p>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] theme-text-muted">
              Core Focus Areas
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {EDUCATION.coursework.map((course) => (
                <span
                  key={course}
                  className="rounded-xl border theme-border px-3.5 py-2 text-sm font-medium"
                  style={{ backgroundColor: 'var(--chip-bg)' }}
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
