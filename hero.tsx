'use client'

import { useEffect, useRef, useState } from 'react'
import { getPhoto, formatCitation, type FolderDef } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { playClick, isSoundEnabled } from '@/lib/sound'
import { X, Calendar, MapPin, Copy, Check, Download, LayoutGrid, Rows, Loader2 } from 'lucide-react'

const HOLD_MS = 1400

function FilmFrame({
  photoId,
  index,
  onVisible,
  registerFrameEl,
}: {
  photoId: string
  index: number
  onVisible: (i: number) => void
  registerFrameEl: (i: number, el: HTMLDivElement | null) => void
}) {
  const { detach, detachedIds } = usePhotoLab()
  const frameRef = useRef<HTMLDivElement>(null)
  const holdTimer = useRef<number | null>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [charging, setCharging] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [copied, setCopied] = useState(false)
  const played = useRef(false)
  const photo = getPhoto(photoId)
  const detached = detachedIds.has(photoId)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        const e = entries[0]
        if (e.isIntersecting && e.intersectionRatio > 0.65) {
          onVisible(index)
          if (!played.current && isSoundEnabled()) {
            played.current = true
            playClick()
          }
        }
        if (!e.isIntersecting) played.current = false
      },
      { threshold: [0, 0.65, 1] },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [index, onVisible])

  useEffect(() => {
    registerFrameEl(index, frameRef.current)
    return () => registerFrameEl(index, null)
  }, [index, registerFrameEl])

  if (!photo) return null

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
    setCharging(true)
    holdTimer.current = window.setTimeout(() => {
      const el = frameRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      detach(photo.id, rect, pointer.current.x, pointer.current.y)
      setCharging(false)
    }, HOLD_MS)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY }
  }

  return (
    <div className="relative mx-auto flex w-full max-w-xl gap-3 py-6">
      <div aria-hidden className="flex flex-col justify-between py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="h-3 w-5 rounded-[2px] bg-black/70" />
        ))}
      </div>
      <div
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={clearHold}
        onPointerLeave={clearHold}
        className="relative flex-1 touch-none select-none overflow-hidden rounded-[3px] border-2 border-black/70 bg-black"
        style={{ cursor: detached ? 'default' : 'grab' }}
      >
        {detached ? (
          <div className="flex aspect-[4/3] w-full items-center justify-center border border-dashed border-white/30 text-[10px] uppercase tracking-widest text-white/50">
            torn from the reel — find it floating
          </div>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.title}
              crossOrigin="anonymous"
              draggable={false}
              onLoad={() => setLoaded(true)}
              className="block w-full object-contain transition-[filter,opacity] duration-500 ease-out"
              style={{ filter: loaded ? 'blur(0px)' : 'blur(16px)', opacity: loaded ? 1 : 0.6 }}
            />
            <span
              aria-hidden
              className="absolute inset-x-3 bottom-2 h-0.5 origin-left rounded-full bg-primary transition-transform ease-linear"
              style={{
                transform: `scaleX(${charging ? 1 : 0})`,
                transitionDuration: charging ? `${HOLD_MS}ms` : '150ms',
              }}
            />
          </>
        )}
        <div className="bg-black/85 p-4 text-white">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/60">
            <span>Frame {index + 1}</span>
            <span className="h-px flex-1 bg-white/20" />
            <span>{photo.date}</span>
          </div>
          <h3 className="mt-1 font-serif text-xl italic">{photo.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-white/70">{photo.caption}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] uppercase tracking-widest text-white/50">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {photo.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {photo.date}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
            <button
              onClick={(e) => {
                e.stopPropagation()
                navigator.clipboard?.writeText(formatCitation(photo)).then(() => {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                })
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-[9px] uppercase tracking-widest text-white/70 transition-colors hover:border-primary hover:text-primary"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy citation'}
            </button>
            <a
              href={photo.src}
              download={`${photo.id}.png`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-[9px] uppercase tracking-widest text-white/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Download className="h-3 w-3" />
              Download
            </a>
          </div>
        </div>
      </div>
      <div aria-hidden className="flex flex-col justify-between py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="h-3 w-5 rounded-[2px] bg-black/70" />
        ))}
      </div>
    </div>
  )
}

function ContactSheet({ folder }: { folder: FolderDef }) {
  const { openLightbox } = usePhotoLab()
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 px-1 sm:grid-cols-3 md:grid-cols-4">
      {folder.photoIds.map((id, i) => {
        const photo = getPhoto(id)
        if (!photo) return null
        return (
          <button
            key={id}
            onClick={() => openLightbox(folder.photoIds, i)}
            className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-[2px] border border-white/15 bg-black/60 p-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.title}
              crossOrigin="anonymous"
              draggable={false}
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-1.5 text-left text-[9px] uppercase tracking-widest text-white/80">
              {i + 1} · {photo.date}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function FilmReel({ folder, onClose }: { folder: FolderDef | null; onClose: () => void }) {
  const [view, setView] = useState<'reel' | 'sheet'>('reel')
  const [active, setActive] = useState(0)
  const [zipping, setZipping] = useState(false)
  const frameEls = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (folder) {
      setView('reel')
      setActive(0)
    }
  }, [folder?.id])

  useEffect(() => {
    if (!folder || view !== 'reel') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
      const next = Math.min(Math.max(active + dir, 0), folder.photoIds.length - 1)
      frameEls.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [folder, view, active])

  const registerFrameEl = (i: number, el: HTMLDivElement | null) => {
    frameEls.current[i] = el
  }

  const downloadAll = async () => {
    if (!folder || zipping) return
    setZipping(true)
    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()
      await Promise.all(
        folder.photoIds.map(async (id) => {
          const photo = getPhoto(id)
          if (!photo) return
          const res = await fetch(photo.src)
          const blob = await res.blob()
          zip.file(`${id}.png`, blob)
        }),
      )
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${folder.id}.zip`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setZipping(false)
    }
  }

  if (!folder) return null
  return (
    <div className="fixed inset-0 z-[38] overflow-y-auto bg-[#0b0b0c]">
      <span
        aria-hidden
        className="projector-overlay pointer-events-none fixed inset-0 z-10"
      />
      <div className="grain sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b0b0c]/95 px-5 py-4 backdrop-blur sm:px-8">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Screening Room</p>
          <h2 className="font-serif text-2xl italic text-white sm:text-3xl">{folder.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={downloadAll}
            disabled={zipping}
            className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-[10px] uppercase tracking-widest text-white/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {zipping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            {zipping ? 'Zipping…' : 'Download all'}
          </button>
          <div className="flex overflow-hidden rounded-full border border-white/20">
            <button
              onClick={() => setView('reel')}
              aria-pressed={view === 'reel'}
              className={[
                'flex items-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-widest transition-colors',
                view === 'reel' ? 'bg-primary text-primary-foreground' : 'text-white/60 hover:text-white',
              ].join(' ')}
            >
              <Rows className="h-3.5 w-3.5" /> Reel
            </button>
            <button
              onClick={() => setView('sheet')}
              aria-pressed={view === 'sheet'}
              className={[
                'flex items-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-widest transition-colors',
                view === 'sheet' ? 'bg-primary text-primary-foreground' : 'text-white/60 hover:text-white',
              ].join(' ')}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Contact Sheet
            </button>
          </div>
          <button
            onClick={onClose}
            aria-label="Close reel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      <p className="px-5 pt-6 text-center text-[10px] uppercase tracking-widest text-white/40 sm:px-8">
        {view === 'reel'
          ? 'Scroll to watch the reel · arrow keys jump frames · hold a frame to pull it out'
          : 'Click a frame to open it full size'}
      </p>
      <div className="px-5 pb-24 pt-4 sm:px-8">
        {view === 'reel' ? (
          folder.photoIds.map((id, i) => (
            <FilmFrame key={id} photoId={id} index={i} onVisible={setActive} registerFrameEl={registerFrameEl} />
          ))
        ) : (
          <ContactSheet folder={folder} />
        )}
      </div>
    </div>
  )
}
