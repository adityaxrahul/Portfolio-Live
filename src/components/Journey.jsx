import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { JOURNEY } from '../data'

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
      className="relative mx-auto max-w-6xl px-6 py-28 sm:py-36"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-red-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
          Journey
        </span>
      </div>
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
        Path &amp; Focus
      </h2>

      <div className="relative mt-16 pl-8 sm:pl-12">
        {/* Background static track */}
        <div className="absolute bottom-2 left-3 top-2 w-[2px] bg-white/10 sm:left-4" />
        {/* Animated scroll-drawn line */}
        <div
          ref={lineRef}
          className="absolute bottom-2 left-3 top-2 w-[2px] origin-top bg-gradient-to-b from-blue-600 via-blue-400 to-red-600 sm:left-4"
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
              <span className="absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border border-blue-500/60 bg-[#0a0a0c] sm:-left-[39px]">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              </span>

              <div className="glass-card rounded-2xl p-6 sm:p-8">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                  Phase {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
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
