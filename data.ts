'use client'

import { useEffect, useMemo, useState } from 'react'
import { geoAlbersUsa, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import { CITIES, PHOTOS } from '@/lib/data'
import { usePhotoLab } from './photo-lab'
import { motion } from 'motion/react'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json'
const WIDTH = 800
const HEIGHT = 480

function countFor(city: string) {
  return PHOTOS.filter((p) => p.city === city).length
}

export function WorldMap() {
  const { focusCity, activeCity } = usePhotoLab()
  const [statePaths, setStatePaths] = useState<string[]>([])

  // projection is fixed to our viewBox, so it's deterministic
  const projection = useMemo(
    () => geoAlbersUsa().scale(1000).translate([WIDTH / 2, HEIGHT / 2]),
    [],
  )
  const pathGen = useMemo(() => geoPath(projection), [projection])

  useEffect(() => {
    let cancelled = false
    fetch(GEO_URL)
      .then((r) => r.json())
      .then((topology) => {
        if (cancelled) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fc = feature(topology, (topology as any).objects.states) as unknown as FeatureCollection<Geometry>
        const paths = fc.features.map((f) => pathGen(f) || '')
        setStatePaths(paths.filter(Boolean))
      })
      .catch(() => setStatePaths([]))
    return () => {
      cancelled = true
    }
  }, [pathGen])

  return (
    <section id="map" className="relative border-t border-border/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5"
        >
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.3em] text-primary">
              Where it happened
            </p>
            <h2 className="font-serif text-4xl italic text-foreground sm:text-6xl">The Map</h2>
          </div>
          <p className="max-w-sm text-right text-xs uppercase leading-relaxed tracking-widest text-muted-foreground">
            Tap a city and its candids flash up from the timeline below.
          </p>
        </motion.header>

        <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
          <div className="bg-archive-grid overflow-hidden rounded-sm border border-border">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="h-full w-full"
              role="img"
              aria-label="Map of the United States with photographed cities marked"
            >
              <g>
                {statePaths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="var(--muted)"
                    stroke="var(--border)"
                    strokeWidth={0.6}
                    className="transition-colors hover:fill-[var(--secondary)]"
                  />
                ))}
              </g>

              {CITIES.map((city) => {
                const pt = projection(city.coordinates)
                if (!pt) return null
                const [x, y] = pt
                const active = activeCity === city.name
                return (
                  <g
                    key={city.name}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => focusCity(city.name)}
                    className="cursor-pointer"
                  >
                    {active && (
                      <circle r={13} className="animate-ping" fill="var(--primary)" opacity={0.35} />
                    )}
                    <circle
                      r={active ? 7 : 5}
                      fill={active ? 'var(--accent)' : 'var(--primary)'}
                      stroke="var(--background)"
                      strokeWidth={2}
                    />
                    <text
                      textAnchor="middle"
                      y={-12}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        letterSpacing: 1,
                        textTransform: 'uppercase',
                        fill: active ? 'var(--accent)' : 'var(--foreground)',
                        pointerEvents: 'none',
                      }}
                    >
                      {city.name}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* city index */}
          <ul className="flex flex-col divide-y divide-border rounded-sm border border-border">
            {CITIES.map((city) => {
              const active = activeCity === city.name
              return (
                <li key={city.name}>
                  <button
                    onClick={() => focusCity(city.name)}
                    className={[
                      'flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                      active ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary',
                    ].join(' ')}
                  >
                    <span>
                      <span className="block font-serif text-lg italic">{city.name}</span>
                      <span
                        className={[
                          'text-[10px] uppercase tracking-widest',
                          active ? 'text-primary-foreground/80' : 'text-muted-foreground',
                        ].join(' ')}
                      >
                        {city.region}
                      </span>
                    </span>
                    <span className="text-xs uppercase tracking-widest">
                      {countFor(city.name)} shots
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
