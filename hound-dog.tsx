'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { PHOTOS, ERAS } from '@/lib/data'
import { usePhotoLab } from './photo-lab'

const ALL_TAGS = Array.from(new Set(PHOTOS.flatMap((p) => p.tags))).sort()

export function FilterBar() {
  const { filterQuery, setFilterQuery, filterTags, toggleFilterTag, filterEra, toggleFilterEra, clearFilters } =
    usePhotoLab()
  const [open, setOpen] = useState(false)
  const hasFilter = filterQuery.trim().length > 0 || filterTags.size > 0 || filterEra !== null

  return (
    <div className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3 sm:px-8">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <input
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search the archive — city, tag, caption…"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={[
            'rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-widest transition-colors',
            open ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary hover:text-primary',
          ].join(' ')}
        >
          Tags {filterTags.size > 0 ? `(${filterTags.size})` : ''}
        </button>
        {hasFilter && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-accent"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap gap-1.5 px-5 pb-3 sm:px-8">
        {ERAS.map((era) => {
          const active = filterEra !== null && filterEra[0] === era.from && filterEra[1] === era.to
          return (
            <button
              key={era.label}
              onClick={() => toggleFilterEra([era.from, era.to])}
              className={[
                'rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-widest transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-primary',
              ].join(' ')}
            >
              {era.label}
            </button>
          )
        })}
      </div>
      {open && (
        <div className="mx-auto flex max-w-6xl flex-wrap gap-1.5 px-5 pb-3 sm:px-8">
          {ALL_TAGS.map((tag) => {
            const active = filterTags.has(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleFilterTag(tag)}
                className={[
                  'rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-widest transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-primary',
                ].join(' ')}
              >
                {tag}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
