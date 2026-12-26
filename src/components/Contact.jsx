import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data'
import MagneticButton from './MagneticButton'
import ParticleField from './ParticleField'
import SplitHeading from './SplitHeading'

gsap.registerPlugin(ScrollTrigger)

export default function Contact({
  hasResume,
  reducedMotion,
  isLowPower = false,
  theme = 'dark',
}) {
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (reducedMotion || !contentRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current.children,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="section-surface z-[9] overflow-hidden border-t theme-border pt-24 pb-12 sm:pt-32"
    >
      <ParticleField
        reducedMotion={reducedMotion}
        isLowPower={isLowPower}
        theme={theme}
      />

      <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-blue-600/15 blur-[150px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-red-600/15 blur-[150px]" />

      <div ref={contentRef} className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-gradient-to-r from-blue-500 to-violet-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] theme-text-secondary">
            Contact
          </span>
        </div>

        <SplitHeading
          text="Let's build something meaningful together."
          className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          reducedMotion={reducedMotion}
        />

        <p className="mt-6 max-w-xl text-base theme-text-secondary sm:text-lg">
          Open to collaborating on practical software projects, open-source
          contributions, and learning opportunities.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <MagneticButton
            onClick={handleCopyEmail}
            reducedMotion={reducedMotion}
            className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20"
          >
            <span>{copied ? 'Email copied!' : PROFILE.email}</span>
            <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-medium">
              {copied ? 'Copied' : 'Copy'}
            </span>
          </MagneticButton>

          <MagneticButton
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            reducedMotion={reducedMotion}
            className="glass-card inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
          >
            <span>GitHub</span>
          </MagneticButton>

          <MagneticButton
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            reducedMotion={reducedMotion}
            className="glass-card inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
          >
            <span>LinkedIn</span>
          </MagneticButton>

          {hasResume && (
            <MagneticButton
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              reducedMotion={reducedMotion}
              className="glass-card inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
            >
              <span>Resume</span>
            </MagneticButton>
          )}
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t theme-border pt-8 text-sm theme-text-muted sm:flex-row sm:items-center">
          <p>
            {PROFILE.name} &middot; {PROFILE.university}
          </p>
        </div>
      </div>
    </footer>
  )
}
