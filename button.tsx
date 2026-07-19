'use client'

import { useEffect, useState } from 'react'
import { YEARS } from '@/lib/data'

export function TimelineNav() {
  const [active, setActive] = useState<number>(YEARS[0])

  useEffect(() => {
    const els = YEARS.map((y) => document.getElementById(`year-${y}`)).filter(Boolean) as HTMLElement[]
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActive(Number(visible[0].target.id.replace('year-', '')))
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <nav
      aria-label="Jump to year"
      className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 sm:right-5 md:flex"
    >
      {YEARS.map((year) => {
        const isActive = year === active
        return (
          <button
            key={year}
            onClick={() => document.getElementById(`year-${year}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            aria-label={`Jump to ${year}`}
            aria-current={isActive}
            className="pointer-events-auto group flex items-center gap-2"
          >
            <span
              className={[
                'text-[10px] uppercase tracking-widest transition-all duration-300',
                isActive
                  ? 'translate-x-0 text-primary opacity-100'
                  : 'translate-x-2 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
              ].join(' ')}
            >
              {year}
            </span>
            <span
              className={[
                'block rounded-full border transition-all duration-300',
                isActive
                  ? 'h-2.5 w-2.5 border-primary bg-primary'
                  : 'h-1.5 w-1.5 border-muted-foreground bg-transparent group-hover:border-primary',
              ].join(' ')}
            />
          </button>
        )
      })}
    </nav>
  )
}
