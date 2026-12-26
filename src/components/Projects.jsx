import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROJECT_FILTERS, PROJECTS } from '../data'
import MagneticButton from './MagneticButton'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

function ProjectCard({ project, index, reducedMotion, isLowPower }) {
  const cardRef = useRef(null)
  const glowRef = useRef(null)
  const glareRef = useRef(null)

  const handleMouseMove = (e) => {
    if (reducedMotion || isLowPower || window.innerWidth < 768) return
    if (window.matchMedia('(pointer: coarse)').matches) return
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -7
    const rotateY = ((x - centerX) / centerX) * 7

    card.style.transform = `perspective(950px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    if (glowRef.current) {
      glowRef.current.style.opacity = '1'
      glowRef.current.style.background = `radial-gradient(380px circle at ${x}px ${y}px, rgba(37, 99, 235, 0.22), rgba(124, 58, 237, 0.16) 40%, rgba(220, 38, 38, 0.1) 70%, transparent 85%)`
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0.35'
      glareRef.current.style.background = `radial-gradient(220px circle at ${x}px ${y}px, rgba(255, 255, 255, 0.35), transparent 70%)`
    }
  }

  const handleMouseLeave = () => {
    const card = cardRef.current
    if (!card) return
    card.style.transform =
      'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    if (glowRef.current) glowRef.current.style.opacity = '0'
    if (glareRef.current) glareRef.current.style.opacity = '0'
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="project-slide glass-card relative flex h-full w-[calc(100vw-2rem)] max-w-[380px] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl p-5 transition-transform duration-200 ease-out sm:w-[390px] sm:max-w-none md:w-[410px] md:p-8"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 mix-blend-overlay"
      />

      <div className="relative">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] theme-text-muted">
          <span>
            Project {String(index + 1).padStart(2, '0')} · {project.category}
          </span>
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-red-500" />
        </div>

        <h3 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
          {project.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed theme-text-secondary sm:text-base">
          {project.description}
        </p>
      </div>

      <div className="relative mt-6 sm:mt-8">
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border theme-border px-3 py-1 text-xs font-medium"
              style={{ backgroundColor: 'var(--chip-bg)' }}
            >
              {tag}
            </span>
          ))}
        </div>

        <MagneticButton
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          reducedMotion={reducedMotion || isLowPower}
          className="xs-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border theme-border px-4 py-3 text-sm font-medium hover:border-violet-500/50 hover:bg-violet-600/15"
          style={{ backgroundColor: 'var(--chip-bg)' }}
        >
          <span>View on GitHub</span>
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 17L17 7M17 7H8M17 7V16"
            />
          </svg>
        </MagneticButton>
      </div>
    </article>
  )
}

export default function Projects({ reducedMotion, isLowPower = false }) {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('All')

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS
    return PROJECTS.filter((p) => p.category === activeFilter)
  }, [activeFilter])

  useEffect(() => {
    if (reducedMotion) return

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!section || !track) return

      const scrollAmount = Math.max(
        0,
        track.scrollWidth - section.clientWidth + 48
      )

      if (scrollAmount <= 20) {
        gsap.set(track, { x: 0 })
        return
      }

      const tween = gsap.to(track, {
        x: () => -Math.max(0, track.scrollWidth - section.clientWidth + 48),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () =>
            `+=${Math.max(200, track.scrollWidth - section.clientWidth + 48)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })

      const slides = track.querySelectorAll('.project-slide')
      slides.forEach((slide) => {
        gsap.fromTo(
          slide,
          { scale: 0.94, opacity: 0.85 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: slide,
              containerAnimation: tween,
              start: 'left 85%',
              end: 'center center',
              scrub: true,
            },
          }
        )
      })
    })

    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => mm.revert()
  }, [reducedMotion, filteredProjects])

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-surface z-[5] overflow-hidden py-20 md:flex md:min-h-[100svh] md:flex-col md:justify-center md:py-16"
    >
      <div className="heavy-glow pointer-events-none absolute -left-32 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="heavy-glow pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-violet-600/15 blur-[140px]" />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-gradient-to-r from-blue-500 to-violet-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
            Projects
          </span>
        </div>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SplitHeading
            text="Selected Work"
            className="fluid-h2 font-bold tracking-tight"
            reducedMotion={reducedMotion}
          />

          <div
            role="tablist"
            aria-label="Filter projects"
            className="inline-flex w-fit items-center gap-1 rounded-full border theme-border p-1"
            style={{ backgroundColor: 'var(--chip-bg)' }}
          >
            {PROJECT_FILTERS.map((tab) => {
              const active = activeFilter === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 via-violet-600 to-red-600 text-white shadow-md'
                      : 'theme-text-secondary hover:opacity-100'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        <p className="mt-3 text-xs theme-text-muted md:hidden">
          Swipe to explore projects
        </p>
      </div>

      <div className="mt-8 w-full sm:mt-10">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:gap-6 sm:px-6 md:w-max md:overflow-visible md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] md:pb-0 md:will-change-transform"
        >
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={idx}
              reducedMotion={reducedMotion}
              isLowPower={isLowPower}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
