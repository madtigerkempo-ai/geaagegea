'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { getPhoto, PHOTOS, FOLDERS, type Photo, type FolderDef } from '@/lib/data'
import { PhotoLightbox } from './photo-lightbox'
import { FilmReel } from './film-reel'
import { X, FolderOpen } from 'lucide-react'

type Phase = 'held' | 'falling' | 'resting'

type FloatItem = {
  key: string
  photoId: string
  w: number
  h: number
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  phase: Phase
  grabDX: number
  grabDY: number
  respawnAt: number | null
}

type Folder = {
  id: string
  x: number
  y: number
  photoIds: string[]
}

type PhotoLabValue = {
  detachedIds: Set<string>
  highlightIds: Set<string>
  detach: (photoId: string, rect: DOMRect, clientX: number, clientY: number) => void
  openLightbox: (ids: string[], index?: number) => void
  registerCard: (photoId: string, el: HTMLElement | null) => void
  flashPhotos: (ids: string[]) => void
  surpriseMe: () => void
  activeCity: string | null
  focusCity: (city: string) => void
  clearCity: () => void
  filterQuery: string
  setFilterQuery: (q: string) => void
  filterTags: Set<string>
  toggleFilterTag: (tag: string) => void
  filterEra: [number, number] | null
  toggleFilterEra: (era: [number, number]) => void
  filterByTag: (tag: string) => void
  clearFilters: () => void
  matches: (photo: Photo) => boolean
  openFilmReel: (folder: FolderDef) => void
  closeFilmReel: () => void
  closeLightbox: () => void
}

const PhotoLabContext = createContext<PhotoLabValue | null>(null)

export function usePhotoLab() {
  const ctx = useContext(PhotoLabContext)
  if (!ctx) throw new Error('usePhotoLab must be used within PhotoLabProvider')
  return ctx
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
let seq = 0

export function PhotoLabProvider({ children }: { children: ReactNode }) {
  const [, setTick] = useState(0)
  const rerender = useCallback(() => setTick((t) => (t + 1) % 1_000_000), [])

  const itemsRef = useRef<FloatItem[]>([])
  const heldKeyRef = useRef<string | null>(null)
  const runningRef = useRef(false)
  const rafRef = useRef<number | null>(null)

  const [detachedIds, setDetachedIds] = useState<Set<string>>(new Set())
  const [folders, setFolders] = useState<Folder[]>([])
  const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set())
  const [activeCity, setActiveCity] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<{ ids: string[]; index: number } | null>(null)
  const [filterQuery, setFilterQuery] = useState('')
  const [filterTags, setFilterTags] = useState<Set<string>>(new Set())
  const [filterEra, setFilterEra] = useState<[number, number] | null>(null)
  const [filmReelFolder, setFilmReelFolder] = useState<FolderDef | null>(null)

  const openFilmReel = useCallback((folder: FolderDef) => {
    setFilmReelFolder(folder)
    const url = new URL(window.location.href)
    url.searchParams.set('folder', folder.id)
    url.searchParams.delete('photo')
    window.history.replaceState(null, '', url)
  }, [])
  const closeFilmReel = useCallback(() => {
    setFilmReelFolder(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('folder')
    window.history.replaceState(null, '', url)
  }, [])

  // pick up a deep link on first load: ?folder=<id> and/or ?photo=<id>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const folderId = params.get('folder')
    const photoId = params.get('photo')
    if (folderId) {
      const folder = FOLDERS.find((f) => f.id === folderId)
      if (folder) setFilmReelFolder(folder)
    }
    if (photoId && getPhoto(photoId)) {
      setLightbox({ ids: [photoId], index: 0 })
    }
  }, [])

  const toggleFilterTag = useCallback((tag: string) => {
    setFilterTags((prev) => {
      const next = new Set(prev)
      if (next.has(tag)) next.delete(tag)
      else next.add(tag)
      return next
    })
  }, [])

  const toggleFilterEra = useCallback((era: [number, number]) => {
    setFilterEra((prev) => (prev && prev[0] === era[0] && prev[1] === era[1] ? null : era))
  }, [])

  const clearFilters = useCallback(() => {
    setFilterQuery('')
    setFilterTags(new Set())
    setFilterEra(null)
  }, [])

  const matches = useCallback(
    (photo: Photo) => {
      const q = filterQuery.trim().toLowerCase()
      if (q) {
        const hay = `${photo.title} ${photo.caption} ${photo.city} ${photo.location} ${photo.tags.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (filterTags.size > 0 && !photo.tags.some((t) => filterTags.has(t))) return false
      if (filterEra && (photo.year < filterEra[0] || photo.year > filterEra[1])) return false
      return true
    },
    [filterQuery, filterTags, filterEra],
  )

  const filterByTag = useCallback((tag: string) => {
    setFilterTags(new Set([tag]))
    setFilterQuery('')
    setFilterEra(null)
    setLightbox(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('photo')
    window.history.replaceState(null, '', url)
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50)
  }, [])

  const closeLightbox = useCallback(() => {
    setLightbox(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('photo')
    window.history.replaceState(null, '', url)
  }, [])

  const cardRefs = useRef<Map<string, HTMLElement>>(new Map())

  const registerCard = useCallback((photoId: string, el: HTMLElement | null) => {
    if (el) cardRefs.current.set(photoId, el)
    else cardRefs.current.delete(photoId)
  }, [])

  const openLightbox = useCallback((ids: string[], index = 0) => {
    if (!ids.length) return
    setLightbox({ ids, index })
    const url = new URL(window.location.href)
    url.searchParams.set('photo', ids[index])
    window.history.replaceState(null, '', url)
  }, [])

  const addDetached = useCallback((ids: string[]) => {
    setDetachedIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.add(id))
      return next
    })
  }, [])

  const removeDetached = useCallback((ids: string[]) => {
    setDetachedIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.delete(id))
      return next
    })
  }, [])

  const flashPhotos = useCallback((ids: string[]) => {
    setHighlightIds(new Set(ids))
    const first = ids[0] && cardRefs.current.get(ids[0])
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => setHighlightIds(new Set()), 2600)
  }, [])

  const focusCity = useCallback(
    (city: string) => {
      setActiveCity(city)
      const ids = PHOTOS.filter((p) => p.city === city).map((p) => p.id)
      // let the section reveal, then flash the matching photos
      window.setTimeout(() => flashPhotos(ids), 120)
    },
    [flashPhotos],
  )

  const clearCity = useCallback(() => setActiveCity(null), [])

  const surpriseMe = useCallback(() => {
    const pick = PHOTOS[Math.floor(Math.random() * PHOTOS.length)]
    const el = cardRefs.current.get(pick.id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    flashPhotos([pick.id])
    window.setTimeout(() => openLightbox([pick.id]), 650)
  }, [flashPhotos, openLightbox])

  // ---- physics loop ----
  const startRaf = useCallback(() => {
    if (runningRef.current) return
    runningRef.current = true
    const step = () => {
      const items = itemsRef.current
      const now = performance.now()
      const H = window.innerHeight
      const W = window.innerWidth
      const toRespawn: string[] = []
      let restingIndex = 0
      for (const it of items) {
        if (it.phase === 'falling') {
          it.vy += 0.9
          it.vx *= 0.99
          it.x += it.vx
          it.y += it.vy
          it.rot += it.vrot
          const floor = H - it.h - 10 - (restingIndex % 6) * 6
          if (it.y >= floor) {
            it.y = floor
            it.vy *= -0.42
            it.vx *= 0.7
            it.vrot *= -0.4
            if (Math.abs(it.vy) < 3.2) {
              it.vy = 0
              it.vrot = 0
              it.phase = 'resting'
              it.respawnAt = now + 10000
            }
          }
          if (it.x < 8) {
            it.x = 8
            it.vx *= -0.5
          }
          if (it.x > W - it.w - 8) {
            it.x = W - it.w - 8
            it.vx *= -0.5
          }
        } else if (it.phase === 'resting') {
          restingIndex++
          if (it.respawnAt && now >= it.respawnAt) toRespawn.push(it.key)
        }
      }
      if (toRespawn.length) {
        const respawnedPhotoIds = items
          .filter((i) => toRespawn.includes(i.key))
          .map((i) => i.photoId)
        itemsRef.current = items.filter((i) => !toRespawn.includes(i.key))
        removeDetached(respawnedPhotoIds)
        flashPhotos(respawnedPhotoIds)
      }
      rerender()
      const stillActive =
        itemsRef.current.some((i) => i.phase === 'falling') || heldKeyRef.current !== null
      if (itemsRef.current.length && (stillActive || itemsRef.current.some((i) => i.phase === 'resting'))) {
        // keep looping while there is anything on screen so resting items can respawn
        rafRef.current = requestAnimationFrame(step)
      } else {
        runningRef.current = false
      }
    }
    rafRef.current = requestAnimationFrame(step)
  }, [flashPhotos, removeDetached, rerender])

  const detach = useCallback(
    (photoId: string, rect: DOMRect, clientX: number, clientY: number) => {
      if (detachedIds.has(photoId)) return
      const key = `f${seq++}`
      const item: FloatItem = {
        key,
        photoId,
        w: rect.width,
        h: rect.height,
        x: rect.left,
        y: rect.top,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        phase: 'held',
        grabDX: clientX - rect.left,
        grabDY: clientY - rect.top,
        respawnAt: null,
      }
      itemsRef.current = [...itemsRef.current, item]
      heldKeyRef.current = key
      addDetached([photoId])
      startRaf()
      rerender()
    },
    [addDetached, detachedIds, rerender, startRaf],
  )

  // global pointer listeners for the held item
  useEffect(() => {
    const findHeld = () => itemsRef.current.find((i) => i.key === heldKeyRef.current)
    const onMove = (e: PointerEvent) => {
      const it = findHeld()
      if (!it) return
      const nx = e.clientX - it.grabDX
      const ny = e.clientY - it.grabDY
      it.vx = clamp(nx - it.x, -60, 60)
      it.vy = clamp(ny - it.y, -60, 60)
      it.x = nx
      it.y = ny
      rerender()
    }
    const onUp = (e: PointerEvent) => {
      const key = heldKeyRef.current
      if (!key) return
      heldKeyRef.current = null
      const it = itemsRef.current.find((i) => i.key === key)
      if (!it) return

      const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
      const folderEl = target?.closest('[data-folder-id]') as HTMLElement | null
      const cardEl = target?.closest('[data-photo-id]') as HTMLElement | null

      if (folderEl?.dataset.folderId) {
        const fid = folderEl.dataset.folderId
        setFolders((prev) =>
          prev.map((f) =>
            f.id === fid && !f.photoIds.includes(it.photoId)
              ? { ...f, photoIds: [...f.photoIds, it.photoId] }
              : f,
          ),
        )
        itemsRef.current = itemsRef.current.filter((i) => i.key !== key)
        rerender()
        return
      }

      const targetId = cardEl?.dataset.photoId
      if (targetId && targetId !== it.photoId && !detachedIds.has(targetId)) {
        const fx = clamp(e.clientX - 90, 12, window.innerWidth - 200)
        const fy = clamp(e.clientY - 60, 12, window.innerHeight - 160)
        const folder: Folder = {
          id: `folder-${seq++}`,
          x: fx,
          y: fy,
          photoIds: [it.photoId, targetId],
        }
        setFolders((prev) => [...prev, folder])
        addDetached([it.photoId, targetId])
        itemsRef.current = itemsRef.current.filter((i) => i.key !== key)
        rerender()
        return
      }

      // otherwise: drop with gravity
      it.phase = 'falling'
      it.vrot = (Math.random() - 0.5) * 7
      startRaf()
      rerender()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [addDetached, detachedIds, rerender, startRaf])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const closeFolder = useCallback(
    (folder: Folder) => {
      setFolders((prev) => prev.filter((f) => f.id !== folder.id))
      removeDetached(folder.photoIds)
      flashPhotos(folder.photoIds)
    },
    [flashPhotos, removeDetached],
  )

  const value = useMemo<PhotoLabValue>(
    () => ({
      detachedIds,
      highlightIds,
      detach,
      openLightbox,
      registerCard,
      flashPhotos,
      surpriseMe,
      activeCity,
      focusCity,
      clearCity,
      filterQuery,
      setFilterQuery,
      filterTags,
      toggleFilterTag,
      filterEra,
      toggleFilterEra,
      filterByTag,
      clearFilters,
      matches,
      openFilmReel,
      closeFilmReel,
      closeLightbox,
    }),
    [
      detachedIds,
      highlightIds,
      detach,
      openLightbox,
      registerCard,
      flashPhotos,
      surpriseMe,
      activeCity,
      focusCity,
      clearCity,
      filterQuery,
      filterTags,
      toggleFilterTag,
      filterEra,
      toggleFilterEra,
      filterByTag,
      clearFilters,
      matches,
      openFilmReel,
      closeFilmReel,
      closeLightbox,
    ],
  )

  const items = itemsRef.current

  return (
    <PhotoLabContext.Provider value={value}>
      {children}

      {/* floating physics layer */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {items.map((it) => {
          const photo = getPhoto(it.photoId)
          if (!photo) return null
          const resting = it.phase === 'resting'
          return (
            <div
              key={it.key}
              className="absolute will-change-transform"
              style={{
                width: it.w,
                height: it.h,
                transform: `translate3d(${it.x}px, ${it.y}px, 0) rotate(${it.rot}deg)`,
                pointerEvents: resting ? 'auto' : 'none',
                cursor: resting ? 'pointer' : 'grabbing',
              }}
              onClick={resting ? () => openLightbox([it.photoId]) : undefined}
            >
              <div className="photo-frame grain h-full w-full overflow-hidden rounded-[2px] border border-border p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src || '/placeholder.svg'}
                  alt={photo.title}
                  crossOrigin="anonymous"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
              {resting && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[9px] uppercase tracking-widest text-background">
                  respawning
                </span>
              )}
            </div>
          )
        })}

        {/* folders */}
        {folders.map((folder) => {
          const cover = getPhoto(folder.photoIds[0])
          const second = getPhoto(folder.photoIds[1])
          return (
            <div
              key={folder.id}
              data-folder-id={folder.id}
              className="pointer-events-auto absolute"
              style={{ transform: `translate3d(${folder.x}px, ${folder.y}px, 0)` }}
            >
              <div className="relative w-[168px]">
                {second && (
                  <div className="photo-frame absolute left-2 top-2 h-24 w-full rotate-6 rounded-[2px] border border-border" />
                )}
                <div className="photo-frame grain relative h-28 w-full -rotate-2 overflow-hidden rounded-[2px] border border-border p-1.5">
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover.src || '/placeholder.svg'}
                      alt=""
                      crossOrigin="anonymous"
                      className="h-full w-full object-cover opacity-90"
                    />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/55 text-background">
                    <span className="font-serif text-2xl italic">Folder</span>
                    <span className="text-[10px] uppercase tracking-widest">
                      {folder.photoIds.length} candids
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <button
                    onClick={() => openFilmReel({ id: folder.id, title: 'Folder', photoIds: folder.photoIds })}
                    className="flex flex-1 items-center justify-center gap-1 rounded-[2px] border border-border bg-card px-2 py-1 text-[10px] uppercase tracking-widest text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <FolderOpen className="h-3 w-3" /> Open
                  </button>
                  <button
                    aria-label="Dissolve folder"
                    onClick={() => closeFolder(folder)}
                    className="flex items-center justify-center rounded-[2px] border border-border bg-card p-1 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <PhotoLightbox
        ids={lightbox?.ids ?? null}
        index={lightbox?.index ?? 0}
        onClose={closeLightbox}
      />

      <FilmReel folder={filmReelFolder} onClose={closeFilmReel} />
    </PhotoLabContext.Provider>
  )
}
