import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  SKILL_GROUPS,
  SKILL_MARQUEE_BOTTOM,
  SKILL_MARQUEE_TOP,
} from '../data'
import SkillSphere from './SkillSphere'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

export default function Skills({
  reducedMotion,
  isLowPower = false,
  theme = 'dark',
}) {
  const sectionRef = useRef(null)
  const topRowRef = useRef(null)
  const bottomRowRef = useRef(null)
  const cardsRef = useRef([])

  useEffect(() => {
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      if (topRowRef.current && bottomRowRef.current) {
        gsap.fromTo(
          topRowRef.current,
          { xPercent: 4 },
          {
            xPercent: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        )

        gsap.fromTo(
          bottomRowRef.current,
          { xPercent: -14 },
          {
            xPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        )
      }

      gsap.from(cardsRef.current.filter(Boolean), {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: cardsRef.current[0] || sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const topItems = [...SKILL_MARQUEE_TOP, ...SKILL_MARQUEE_TOP]
  const bottomItems = [...SKILL_MARQUEE_BOTTOM, ...SKILL_MARQUEE_BOTTOM]

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section-surface z-[4] overflow-hidden py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full bg-blue-600/10 blur-[140px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full bg-violet-600/10 blur-[140px]" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-gradient-to-r from-red-500 to-violet-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
            Skills
          </span>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitHeading
              text="Core Technologies & Foundations"
              className="text-3xl font-bold tracking-tight sm:text-5xl"
              reducedMotion={reducedMotion}
            />
            <p className="mt-4 max-w-xl text-sm leading-relaxed theme-text-secondary sm:text-base">
              A balanced foundation across systems languages, web fundamentals,
              developer tooling, and core computer science concepts.
            </p>
          </div>

          <div className="lg:col-span-5">
            <SkillSphere
              reducedMotion={reducedMotion}
              isLowPower={isLowPower}
              theme={theme}
            />
          </div>
        </div>
      </div>

      {/* Two rows of chips sliding in opposite directions */}
      <div className="mt-10 space-y-4">
        <div className="overflow-hidden">
          <div
            ref={topRowRef}
            className="flex w-max gap-3 px-6 will-change-transform"
          >
            {topItems.map((chip, idx) => (
              <span
                key={`top-${chip}-${idx}`}
                className="glass-card whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div
            ref={bottomRowRef}
            className="flex w-max gap-3 px-6 will-change-transform"
          >
            {bottomItems.map((chip, idx) => (
              <span
                key={`bot-${chip}-${idx}`}
                className="glass-card whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium theme-text-secondary"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped cards */}
      <div className="mx-auto mt-14 grid max-w-6xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-6">
        {SKILL_GROUPS.map((group, idx) => (
          <div
            key={group.category}
            ref={(el) => {
              cardsRef.current[idx] = el
            }}
            className={`glass-card group relative overflow-hidden rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1 ${
              idx < 3
                ? 'lg:col-span-2'
                : idx === 4
                  ? 'sm:col-span-2 lg:col-span-3'
                  : 'lg:col-span-3'
            }`}
          >
            <div
              className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100 ${
                group.accent === 'blue'
                  ? 'bg-blue-600/20 opacity-60'
                  : group.accent === 'violet'
                    ? 'bg-violet-600/20 opacity-60'
                    : 'bg-red-600/20 opacity-60'
              }`}
            />
            <h3 className="relative text-sm font-semibold uppercase tracking-[0.2em] theme-text-secondary">
              {group.category}
            </h3>
            <ul className="relative mt-5 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border theme-border px-3 py-1.5 text-sm font-medium"
                  style={{ backgroundColor: 'var(--chip-bg)' }}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
