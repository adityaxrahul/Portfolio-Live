import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { JOURNEY } from '../data'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

export default function Journey({ reducedMotion }) {
  const sectionRef = useRef(null)
  const lineRef = useRef(null)
  const itemsRef = useRef([])

  useEffect(() => {
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: 0.6,
            },
          }
        )
      }

      itemsRef.current.filter(Boolean).forEach((item) => {
        gsap.from(item, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 82%',
            once: true,
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="section-surface z-[7] mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-gradient-to-r from-red-500 to-violet-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
          Journey
        </span>
      </div>

      <SplitHeading
        text="Path & Focus"
        className="text-3xl font-bold tracking-tight sm:text-5xl"
        reducedMotion={reducedMotion}
      />

      <div className="relative mt-14 pl-8 sm:pl-12">
        <div className="absolute bottom-2 left-3 top-2 w-[2px] bg-white/10 sm:left-4" />
        <div
          ref={lineRef}
          className="absolute bottom-2 left-3 top-2 w-[2px] origin-top bg-gradient-to-b from-blue-600 via-violet-500 to-red-600 sm:left-4"
        />

        <div className="space-y-10">
          {JOURNEY.map((step, idx) => (
            <div
              key={step.title}
              ref={(el) => {
                itemsRef.current[idx] = el
              }}
              className="relative"
            >
              <span
                className="absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border border-violet-500/70 sm:-left-[39px]"
                style={{ backgroundColor: 'var(--bg-primary)' }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-500 to-red-500" />
              </span>

              <div className="glass-card rounded-2xl p-6 sm:p-8">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
                  Phase {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-xl font-semibold sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed theme-text-secondary sm:text-base">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
