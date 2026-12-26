import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE, PROJECTS } from '../data'
import MagneticButton from './MagneticButton'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

export default function GitHubSection({ reducedMotion }) {
  const sectionRef = useRef(null)
  const cardsRef = useRef(null)

  useEffect(() => {
    if (reducedMotion || !cardsRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(cardsRef.current.children, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="github"
      ref={sectionRef}
      className="section-surface z-[8] mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-[1px] w-8 bg-gradient-to-r from-blue-500 to-red-500" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
          GitHub
        </span>
      </div>

      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SplitHeading
          text="Code & Repositories"
          className="text-3xl font-bold tracking-tight sm:text-5xl"
          reducedMotion={reducedMotion}
        />

        <MagneticButton
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
          reducedMotion={reducedMotion}
          className="inline-flex w-fit items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20"
        >
          <span>@{PROFILE.githubHandle}</span>
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 17L17 7M17 7H8M17 7V16"
            />
          </svg>
        </MagneticButton>
      </div>

      <div
        ref={cardsRef}
        className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {PROJECTS.map((project) => (
          <a
            key={project.repo}
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            className="glass-card group flex flex-col justify-between rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
                  {project.category}
                </span>
                <svg
                  className="h-4 w-4 theme-text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
              </div>
              <h3 className="mt-3 text-lg font-bold tracking-tight">
                {project.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm theme-text-secondary">
                {project.description}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border theme-border px-2.5 py-1 text-xs font-medium"
                  style={{ backgroundColor: 'var(--chip-bg)' }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
