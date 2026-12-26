import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { WHAT_I_DO } from '../data'
import ParticleField from './ParticleField'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

function FlipCard({ item, idx, reducedMotion }) {
  const [flipped, setFlipped] = useState(false)

  const accentGradient =
    item.accent === 'blue'
      ? 'from-blue-600/25 via-transparent to-transparent'
      : item.accent === 'violet'
        ? 'from-violet-600/25 via-transparent to-transparent'
        : 'from-red-600/25 via-transparent to-transparent'

  return (
    <div
      className="perspective-1000 h-72 w-full cursor-pointer"
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setFlipped((f) => !f)
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
    >
      <div
        className={`preserve-3d relative h-full w-full transition-transform duration-600 ${
          reducedMotion
            ? ''
            : 'group-hover:rotate-y-180 md:hover:rotate-y-180'
        } ${flipped ? 'rotate-y-180' : ''}`}
      >
        {/* Front */}
        <div className="backface-hidden glass-card absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-7">
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentGradient}`}
          />
          <div className="relative">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-500">
              0{idx + 1} · {item.tag}
            </span>
            <h3 className="mt-3 text-2xl font-bold tracking-tight">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed theme-text-secondary">
              {item.front}
            </p>
          </div>
          <span className="relative text-xs font-medium uppercase tracking-[0.18em] theme-text-muted">
            Hover or tap to flip
          </span>
        </div>

        {/* Back */}
        <div className="backface-hidden rotate-y-180 glass-card absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-7">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-blue-600/20 via-violet-600/15 to-red-600/20" />
          <div className="relative">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">
              In Practice
            </span>
            <h3 className="mt-3 text-xl font-bold tracking-tight">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed theme-text-secondary">
              {item.back}
            </p>
          </div>
          <span className="relative text-xs font-medium uppercase tracking-[0.18em] theme-text-muted">
            Tap to flip back
          </span>
        </div>
      </div>
    </div>
  )
}

export default function WhatIDo({
  reducedMotion,
  isLowPower = false,
  theme = 'dark',
}) {
  const sectionRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    if (reducedMotion || !gridRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current.children,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="what-i-do"
      ref={sectionRef}
      className="section-surface z-[3] overflow-hidden py-24 sm:py-32"
    >
      <ParticleField
        reducedMotion={reducedMotion}
        isLowPower={isLowPower}
        theme={theme}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-gradient-to-r from-violet-500 to-red-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
            What I Do
          </span>
        </div>

        <SplitHeading
          text="How I Build & Learn"
          className="text-3xl font-bold tracking-tight sm:text-5xl"
          reducedMotion={reducedMotion}
        />

        <div
          ref={gridRef}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {WHAT_I_DO.map((item, idx) => (
            <FlipCard
              key={item.title}
              item={item}
              idx={idx}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
