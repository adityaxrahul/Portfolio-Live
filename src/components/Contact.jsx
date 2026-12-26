import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data'

gsap.registerPlugin(ScrollTrigger)

export default function Contact({ hasResume, reducedMotion }) {
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (reducedMotion) return

    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.from(contentRef.current.children, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        })
      }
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
      className="relative overflow-hidden border-t border-white/10 pt-28 pb-12 sm:pt-36"
    >
      <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-blue-600/15 blur-[150px]" />
      <div className="pointer-events-none absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-red-600/15 blur-[150px]" />

      <div ref={contentRef} className="relative mx-auto max-w-6xl px-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[1px] w-8 bg-blue-500" />
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
            Contact
          </span>
        </div>

        <h2 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
          Let&apos;s build something meaningful together.
        </h2>

        <p className="mt-6 max-w-xl text-base text-zinc-400 sm:text-lg">
          Open to collaborating on practical software projects, open-source
          contributions, and learning opportunities.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 to-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>{copied ? 'Email copied!' : PROFILE.email}</span>
            <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-medium">
              {copied ? 'Copied' : 'Copy'}
            </span>
          </button>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition-all hover:border-white/30 hover:bg-white/10"
          >
            <span>GitHub</span>
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition-all hover:border-white/30 hover:bg-white/10"
          >
            <span>LinkedIn</span>
          </a>

          {hasResume && (
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-zinc-200 transition-all hover:border-white/30 hover:bg-white/10"
            >
              <span>Resume</span>
            </a>
          )}
        </div>

        <div className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-sm text-zinc-500 sm:flex-row sm:items-center">
          <p>
            {PROFILE.name} &middot; {PROFILE.university}
          </p>
          <p>Built with React, Tailwind CSS &amp; GSAP</p>
        </div>
      </div>
    </footer>
  )
}
