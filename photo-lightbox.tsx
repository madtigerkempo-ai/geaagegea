'use client'

import { PHOTOS } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { SearchX } from 'lucide-react'

export function NoResults() {
  const { matches, clearFilters } = usePhotoLab()
  const anyMatch = PHOTOS.some(matches)
  if (anyMatch) return null

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-5 py-28 text-center sm:px-8">
      <SearchX className="h-8 w-8 text-muted-foreground" />
      <p className="font-serif text-2xl italic text-foreground">Nothing on file.</p>
      <p className="text-xs uppercase leading-relaxed tracking-widest text-muted-foreground">
        No candids match that search, tag, or era.
      </p>
      <button
        onClick={clearFilters}
        className="mt-2 rounded-full border border-border bg-card px-4 py-2 text-[10px] uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        Clear filters
      </button>
    </div>
  )
}
