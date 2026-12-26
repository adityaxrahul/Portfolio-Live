import { useEffect, useState } from 'react'
import { NAV_LINKS, PROFILE } from '../data'

export default function Navbar({ hasResume }) {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('hero')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean)
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  const handleLinkClick = () => {
    setMenuOpen(false)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#0a0a0c]/75 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
      >
        <a
          href="#hero"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold tracking-wider transition-colors group-hover:border-blue-500/60 group-hover:bg-blue-600/20">
            {PROFILE.monogram}
          </span>
          <span className="hidden sm:inline">{PROFILE.name}</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-white/10 font-medium text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {hasResume && (
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-zinc-200 transition-all hover:border-white/30 hover:bg-white/5 hover:text-white"
            >
              Resume
            </a>
          )}
          <a
            href="#contact"
            className="rounded-full bg-gradient-to-r from-blue-600 to-red-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-600/20 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          >
            Let&apos;s collaborate
          </a>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white md:hidden"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#0a0a0c]/95 px-6 py-5 backdrop-blur-xl md:hidden">
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={handleLinkClick}
                    className={`block rounded-xl px-4 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-white/10 font-medium text-white'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            {hasResume && (
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                onClick={handleLinkClick}
                className="rounded-xl border border-white/15 px-4 py-2.5 text-center text-sm font-medium text-zinc-200"
              >
                Resume
              </a>
            )}
            <a
              href="#contact"
              onClick={handleLinkClick}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-red-600 px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Let&apos;s collaborate
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
