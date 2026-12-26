import { useEffect, useState } from 'react'
import { NAV_LINKS, PROFILE } from '../data'
import MagneticButton from './MagneticButton'

export default function Navbar({
  hasResume,
  theme,
  onToggleTheme,
  reducedMotion,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('hero')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    )
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const isHero = activeId === 'hero' && !scrolled
  const navTextClass = isHero ? 'text-white' : ''

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b theme-border md:backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
        style={scrolled ? { backgroundColor: 'var(--nav-bg)' } : undefined}
      >
        <nav
          aria-label="Primary"
          className={`xs-nav mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-4 py-3 sm:px-6 ${navTextClass}`}
        >
          <a
            href="#hero"
            className="group flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight"
          >
            <span className="xs-nav-btn flex h-8 w-8 items-center justify-center rounded-lg border theme-border bg-gradient-to-br from-blue-600/20 via-violet-600/20 to-red-600/20 text-[11px] font-bold tracking-wider">
              {PROFILE.monogram}
            </span>
            <span className="hidden xl:inline font-heading">
              {PROFILE.name}
            </span>
          </a>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors xl:px-3 xl:text-sm ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-red-600/20 ring-1 ring-inset ring-violet-500/40'
                        : isHero
                          ? 'text-zinc-300 hover:text-white'
                          : 'theme-text-secondary hover:opacity-100'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Animated Sun / Moon Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="xs-nav-btn relative flex h-9 w-9 items-center justify-center rounded-full border theme-border transition-transform duration-300 hover:scale-105 active:scale-95"
              style={{ backgroundColor: 'var(--chip-bg)' }}
            >
              <span
                className={`absolute transition-all duration-300 ${
                  theme === 'dark'
                    ? 'rotate-0 scale-100 opacity-100'
                    : 'rotate-90 scale-0 opacity-0'
                }`}
              >
                <svg
                  className="h-4 w-4 text-amber-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="12" cy="12" r="4" />
                  <path
                    strokeLinecap="round"
                    d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                  />
                </svg>
              </span>
              <span
                className={`absolute transition-all duration-300 ${
                  theme === 'light'
                    ? 'rotate-0 scale-100 opacity-100'
                    : '-rotate-90 scale-0 opacity-0'
                }`}
              >
                <svg
                  className="h-4 w-4 text-violet-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                  />
                </svg>
              </span>
            </button>

            {hasResume && (
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                className="hidden rounded-full border theme-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-violet-500/50 lg:inline-flex xl:text-sm"
              >
                Resume
              </a>
            )}

            <MagneticButton
              href="#contact"
              reducedMotion={reducedMotion}
              className="hidden rounded-full bg-gradient-to-r from-blue-600 via-violet-600 to-red-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 lg:inline-flex xl:text-sm"
            >
              Let&apos;s collaborate
            </MagneticButton>

            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="xs-nav-btn flex h-9 w-9 items-center justify-center rounded-lg border theme-border lg:hidden"
              style={{ backgroundColor: 'var(--chip-bg)' }}
            >
              <svg
                className="h-4 w-4 sm:h-5 sm:w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                {menuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h16M4 17h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Full-screen animated mobile menu */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[55] flex flex-col justify-between overflow-y-auto bg-[#0a0a0c]/98 px-5 pb-8 pt-20 text-white transition-all duration-300 lg:hidden ${
          menuOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="absolute right-4 top-3.5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <ul className="space-y-1">
          {NAV_LINKS.map((link, idx) => {
            const isActive = activeId === link.id
            return (
              <li
                key={link.id}
                style={{
                  transitionDelay: menuOpen ? `${idx * 30}ms` : '0ms',
                }}
                className={`transition-all duration-300 ${
                  menuOpen
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-3 opacity-0'
                }`}
              >
                <a
                  href={`#${link.id}`}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-xl px-3 py-2 font-heading text-xl font-semibold tracking-tight transition-colors sm:text-2xl ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 via-violet-400 to-red-400 bg-clip-text text-transparent'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-4">
          {hasResume && (
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="xs-btn rounded-xl border border-white/15 px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Resume
            </a>
          )}
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="xs-btn rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 to-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            Let&apos;s collaborate
          </a>
        </div>
      </div>
    </>
  )
}
