import { Hero } from '@/components/archive/hero'
import { WorldMap } from '@/components/archive/world-map'
import { YearSection } from '@/components/archive/year-section'
import { HoundDog } from '@/components/archive/hound-dog'
import { PhotoLabProvider } from '@/components/archive/photo-lab'
import { FilterBar } from '@/components/archive/filter-bar'
import { TimelineNav } from '@/components/archive/timeline-nav'
import { ArchiveControls } from '@/components/archive/archive-controls'
import { NoResults } from '@/components/archive/no-results'
import { YEARS } from '@/lib/data'

const YEAR_TONES: Record<number, string> = {
  1969: 'The year it all caught fire',
  1970: 'On the road, coast to coast',
  1971: 'After hours & open water',
  1972: 'Back to the roots',
  1973: 'Beamed to the whole world',
}

export default function Page() {
  return (
    <PhotoLabProvider>
      <ArchiveControls />
      <TimelineNav />
      <main className="relative">
        <Hero />
        <WorldMap />
        <FilterBar />

        <div className="relative">
          {YEARS.map((year) => (
            <YearSection key={year} year={year} tone={YEAR_TONES[year] ?? 'From the archive'} />
          ))}
          <NoResults />
        </div>

        <footer className="border-t border-border py-16 text-center">
          <p className="font-serif text-3xl italic text-foreground">
            {'"I ain\'t nuthin\' but a hound dog."'}
          </p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            The Hound Dog Archive · A fictional, interactive tribute · 1969—1977
          </p>
        </footer>
      </main>

      <HoundDog />
    </PhotoLabProvider>
  )
}
