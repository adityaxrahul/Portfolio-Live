import { useRef } from 'react'

export default function MagneticButton({
  href,
  onClick,
  children,
  className = '',
  reducedMotion = false,
  ...rest
}) {
  const ref = useRef(null)

  const handleMouseMove = (e) => {
    if (reducedMotion) return
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return
    }
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    el.style.transform = `translate3d(${x * 0.22}px, ${y * 0.22}px, 0)`
  }

  const handleMouseLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'translate3d(0, 0, 0)'
  }

  const sharedClass = `btn-shine transition-transform duration-200 ease-out ${className}`

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={sharedClass}
        {...rest}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      ref={ref}
      type={rest.type || 'button'}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={sharedClass}
      {...rest}
    >
      {children}
    </button>
  )
}
