'use client'

import { getPhoto, type FolderDef } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { FolderOpen } from 'lucide-react'

export function FolderCard({ folder, tilt }: { folder: FolderDef; tilt: number }) {
  const { openFilmReel } = usePhotoLab()
  const cover = getPhoto(folder.photoIds[0])
  const second = getPhoto(folder.photoIds[1])
  if (!cover) return null

  return (
    <figure className="flex flex-col items-center gap-3">
      <button
        onClick={() => openFilmReel({ id: folder.id, title: folder.title, photoIds: folder.photoIds })}
        aria-label={`Open the ${folder.title} reel — ${folder.photoIds.length} photos`}
        style={{ transform: `rotate(${tilt}deg)` }}
        className="group relative block w-full select-none rounded-[2px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:!rotate-0 hover:-translate-y-1.5"
      >
        {second && (
          <span className="photo-frame absolute inset-x-2 -top-2 -z-10 block h-full rotate-3 rounded-[2px] border border-border" />
        )}
        <span className="photo-frame grain block overflow-hidden rounded-[2px] border border-border p-2">
          <span className="relative block overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover.src}
              alt=""
              crossOrigin="anonymous"
              draggable={false}
              className="aspect-[4/3] w-full object-cover opacity-90 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-foreground/55 text-background">
              <FolderOpen className="h-5 w-5" />
              <span className="font-serif text-lg italic">Screening Reel</span>
              <span className="text-[10px] uppercase tracking-widest">{folder.photoIds.length} frames</span>
            </span>
          </span>
          <span className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
            <span className="truncate font-serif text-sm italic text-foreground">{folder.title}</span>
            <span className="shrink-0 text-[10px] uppercase tracking-widest text-primary">Play</span>
          </span>
        </span>
      </button>
    </figure>
  )
}
