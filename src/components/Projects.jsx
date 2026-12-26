import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROJECTS } from '../data'

gsap.registerPlugin(ScrollTrigger)

function ProjectCard({ project, index, reducedMotion }) {
  const cardRef = useRef(null)
  const glowRef = useRef(null)

  const handleMouseMove = (e) => {
    if (reducedMotion) return
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -6
    const rotateY = ((x - centerX) / centerX) * 6

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`
    if (glowRef.current) {
      glowRef.current.style.opacity = '1'
      glowRef.current.style.background = `radial-gradient(360px circle at ${x}px ${y}px, rgba(37, 99, 235, 0.22), rgba(220, 38, 38, 0.1) 45%, transparent 75%)`
    }
  }

  const handleMouseLeave = () => {
    const card = cardRef.current
    if (!card) return
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    if (glowRef.current) {
      glowRef.current.style.opacity = '0'
    }
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="glass-card relative flex h-full w-[84vw] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl p-7 transition-transform duration-200 ease-out sm:w-[400px] md:w-[420px] md:p-8"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      <div className="relative">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
          <span>Project {String(index + 1).padStart(2, '0')}</span>
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-500 to-red-500" />
        </div>

        <h3 className="mt-5 text-2xl font-bold tracking-tight text-white">
          {project.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          {project.description}
        </p>
      </div>

      <div className="relative mt-8">
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-200"
            >
              {tag}
            </span>
          ))}
        </div>

        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-medium text-white transition-all hover:border-blue-500/50 hover:bg-blue-600/20"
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
        </a>
      </div>
    </article>
  )
}

export default function Projects({ reducedMotion }) {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    if (reducedMotion) return

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!section || !track) return

      const getScrollAmount = () => {
        const scrollWidth = track.scrollWidth
        const viewportWidth = section.clientWidth
        return Math.max(0, scrollWidth - viewportWidth + 48)
      }

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })
    })

    return () => mm.revert()
  }, [reducedMotion])

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative overflow-hidden py-24 md:flex md:min-h-screen md:flex-col md:justify-center md:py-16"
    >
      <div className="pointer-events-none absolute -left-32 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-red-600/10 blur-[140px]" />

      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-blue-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
            Projects
          </span>
        </div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Selected Work
          </h2>
          <p className="text-sm text-zinc-400 md:hidden">
            Swipe to explore projects
          </p>
        </div>
      </div>

      <div className="mt-12 w-full">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:w-max md:overflow-visible md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] md:pb-0 md:will-change-transform"
        >
          {PROJECTS.map((project, idx) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={idx}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
