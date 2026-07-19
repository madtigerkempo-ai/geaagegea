'use client'

import { useEffect, useRef, useState } from 'react'
import type { Photo } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { playClick } from '@/lib/sound'
import { Hand } from 'lucide-react'

const HOLD_MS = 3200

// deterministic pseudo-random from a string so SSR/CSR match
function seededRand(str: string, salt: number) {
  let h = 2166136261 ^ salt
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  }
  return ((h >>> 0) % 1000) / 1000
}

export function PhotoCard({ photo, tilt }: { photo: Photo; tilt: number }) {
  const { detach, openLightbox, registerCard, detachedIds, highlightIds, filterByTag } = usePhotoLab()
  const frameRef = useRef<HTMLButtonElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const holdTimer = useRef<number | null>(null)
  const downAt = useRef(0)
  const [charging, setCharging] = useState(false)

  const detached = detachedIds.has(photo.id)
  const highlighted = highlightIds.has(photo.id)

  useEffect(() => {
    registerCard(photo.id, frameRef.current)
    return () => registerCard(photo.id, null)
  }, [photo.id, registerCard])

  const clearHold = () => {
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
    setCharging(false)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (detached) return
    pointer.current = { x: e.clientX, y: e.clientY }
    downAt.current = Date.now()
    setCharging(true)
    holdTimer.current = window.setTimeout(() => {
      const el = frameRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      playClick()
      detach(photo.id, rect, pointer.current.x, pointer.current.y)
      setCharging(false)
    }, HOLD_MS)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY }
    const el = frameRef.current
    if (el) {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--gx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty('--gy', `${((e.clientY - rect.top) / rect.height) * 100}%`)
    }
  }

  const onPointerUp = () => {
    const held = Date.now() - downAt.current
    const wasCharging = charging
    clearHold()
    if (!detached && wasCharging && held < HOLD_MS - 100) {
      playClick()
      openLightbox([photo.id])
    }
  }

  return (
    <figure className="flex flex-col items-center gap-3">
      <button
        ref={frameRef}
        data-photo-id={photo.id}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={clearHold}
        aria-label={`${photo.title}. Click for details, or press and hold to peel off the page.`}
        style={{ ['--tw-rotate' as string]: `${tilt}deg`, transform: `rotate(${tilt}deg)`, touchAction: 'manipulation' }}
        className={[
          'group relative block w-full select-none rounded-[2px] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          detached ? 'pointer-events-none opacity-0' : 'hover:z-10 hover:!rotate-0 hover:-translate-y-1.5',
          highlighted ? 'z-20 animate-flash-in ring-2 ring-primary ring-offset-4 ring-offset-background' : '',
        ].join(' ')}
      >
        <span className="photo-frame grain block overflow-hidden rounded-[2px] border border-border p-2">
          <span className="relative block overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src || '/placeholder.svg'}
              alt={photo.title}
              crossOrigin="anonymous"
              draggable={false}
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
            {/* cursor-follow glare/reflection while hovering */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(160px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.4), transparent 60%)',
                mixBlendMode: 'overlay',
              }}
            />
            {/* date overlay on hover */}
            <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-foreground/80 to-transparent p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="text-[10px] uppercase tracking-widest text-background">
                {photo.date}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-background/80">
                {photo.city}
              </span>
            </span>
          </span>

          {/* caption strip */}
          <span className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
            <span className="truncate font-serif text-sm italic text-foreground">
              {photo.title}
            </span>
            <span className="shrink-0 text-[10px] uppercase tracking-widest text-primary">
              {photo.year}
            </span>
          </span>

          {/* hold-to-peel charge bar */}
          <span
            aria-hidden
            className="absolute inset-x-2 bottom-[42px] h-0.5 origin-left rounded-full bg-primary transition-transform ease-linear"
            style={{
              transform: `scaleX(${charging ? 1 : 0})`,
              transitionDuration: charging ? `${HOLD_MS}ms` : '150ms',
            }}
          />
          {/* hint */}
          <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1 rounded-full bg-foreground/70 px-2 py-1 text-[9px] uppercase tracking-widest text-background opacity-0 transition-opacity duration-300 group-hover:opacity-100 max-sm:opacity-70">
            <Hand className="h-3 w-3" /> hold to peel
          </span>
        </span>
      </button>

      {/* detached placeholder */}
      {detached && (
        <span
          aria-hidden
          className="pointer-events-none absolute mt-2 flex aspect-[4/3] w-full items-center justify-center rounded-[2px] border border-dashed border-border/70 text-[10px] uppercase tracking-widest text-muted-foreground"
          style={{ maxWidth: frameRef.current?.offsetWidth }}
        />
      )}

      {/* hovering tags */}
      <figcaption className="flex flex-wrap justify-center gap-1.5">
        {photo.tags.map((tag, i) => {
          const tx = (seededRand(tag, 1) - 0.5) * 10
          const ty = -(2 + seededRand(tag, 2) * 6)
          const tr = (seededRand(tag, 3) - 0.5) * 6
          const dur = 3.4 + seededRand(tag, 4) * 2.6
          const delay = seededRand(tag, 5) * 2
          return (
            <span
              key={tag}
              className="animate-tag-float inline-block"
              style={
                {
                  ['--tx' as string]: `${tx}px`,
                  ['--ty' as string]: `${ty}px`,
                  ['--tr' as string]: `${tr}deg`,
                  ['--tdur' as string]: `${dur}s`,
                  animationDelay: `${delay}s`,
                } as React.CSSProperties
              }
            >
              <button
                onClick={() => filterByTag(tag)}
                className="inline-block rounded-full border border-border bg-card/70 px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {tag}
              </button>
            </span>
          )
        })}
      </figcaption>
    </figure>
  )
}
