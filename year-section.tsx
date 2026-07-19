'use client'

import { useCallback, useEffect, useState } from 'react'
import { getPhoto, formatCitation } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { playClick } from '@/lib/sound'
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, Camera, Film, User, Copy, Check, Download } from 'lucide-react'

export function PhotoLightbox({
  ids,
  index,
  onClose,
}: {
  ids: string[] | null
  index: number
  onClose: () => void
}) {
  const [current, setCurrent] = useState(index)
  const [copied, setCopied] = useState(false)
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null)
  const { filterByTag } = usePhotoLab()

  useEffect(() => {
    setCurrent(index)
    setCopied(false)
    setDims(null)
  }, [index, ids])

  const go = useCallback(
    (dir: number) => {
      if (!ids) return
      playClick()
      setCurrent((c) => (c + dir + ids.length) % ids.length)
    },
    [ids],
  )

  useEffect(() => {
    if (!ids) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [ids, go, onClose])

  if (!ids) return null
  const photo = getPhoto(ids[current])
  if (!photo) return null

  const meta = [
    { icon: Calendar, label: 'Date', value: photo.date },
    { icon: MapPin, label: 'Location', value: `${photo.location}, ${photo.city}` },
    { icon: User, label: 'Photographer', value: photo.photographer },
    { icon: Camera, label: 'Camera', value: photo.camera },
    { icon: Film, label: 'Film', value: photo.film },
  ]

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${photo.title}, ${photo.date}`}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-background/30 text-background transition-colors hover:bg-background hover:text-foreground"
      >
        <X className="h-5 w-5" />
      </button>

      {ids.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation()
              go(-1)
            }}
            aria-label="Previous"
            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-background/30 text-background transition-colors hover:bg-background hover:text-foreground sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              go(1)
            }}
            aria-label="Next"
            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-background/30 text-background transition-colors hover:bg-background hover:text-foreground sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <div
        className="grid max-h-full w-full max-w-4xl overflow-hidden rounded-sm bg-card shadow-2xl md:grid-cols-[1.3fr_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grain relative flex items-center justify-center overflow-hidden bg-foreground/5 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src || '/placeholder.svg'}
            alt={photo.title}
            crossOrigin="anonymous"
            key={photo.id}
            onLoad={(e) => {
              const img = e.currentTarget
              setDims({ w: img.naturalWidth, h: img.naturalHeight })
            }}
            className="animate-shutter max-h-[45vh] w-full object-contain md:max-h-[76vh]"
          />
          {dims && (
            <span className="absolute bottom-2 right-3 rounded-full bg-foreground/70 px-2 py-0.5 text-[9px] uppercase tracking-widest text-background">
              Archive master · {dims.w}×{dims.h}
            </span>
          )}
        </div>

        <div className="flex flex-col overflow-y-auto p-6 sm:p-8">
          <div className="mb-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-primary">
            <span>{photo.year}</span>
            <span className="h-px flex-1 bg-border" />
            <span>{photo.city}</span>
          </div>
          <h2 className="font-serif text-3xl italic leading-tight text-foreground text-balance sm:text-4xl">
            {photo.title}
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-muted-foreground text-pretty">
            {photo.caption}
          </p>

          <dl className="mt-6 space-y-3 border-t border-border pt-5">
            {meta.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="text-right text-xs text-foreground">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {photo.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => filterByTag(tag)}
                className="rounded-full border border-border bg-secondary px-2.5 py-1 text-[10px] uppercase tracking-widest text-secondary-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(formatCitation(photo)).then(() => {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                })
              }}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy citation'}
            </button>
            <a
              href={photo.src}
              download={`${photo.id}.png`}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Download className="h-3 w-3" />
              Download
            </a>
          </div>

          {ids.length > 1 && (
            <p className="mt-auto pt-6 text-[10px] uppercase tracking-widest text-muted-foreground">
              {current + 1} / {ids.length} in folder
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
