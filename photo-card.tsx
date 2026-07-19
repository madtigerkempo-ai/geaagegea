'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'

/**
 * Renders text as individually hoverable letters. Each letter drifts, tilts
 * and settles back with a springy, fluid motion when the pointer lands on it —
 * neighboring letters stay put, so the word feels alive rather than jumpy.
 */
function HoverLetters({ text }: { text: string }) {
  return (
    <>
      {text.split('').map((char, i) => {
        // deterministic per-letter variation so the motion feels organic,
        // not identical from letter to letter
        const lift = 10 + ((i * 7) % 5) * 4
        const tilt = (i % 2 === 0 ? 1 : -1) * (5 + ((i * 3) % 4) * 3)
        const drift = ((i * 5) % 5) - 2

        return (
          <motion.span
            key={i}
            className="inline-block will-change-transform"
            whileHover={{
              y: -lift,
              x: drift,
              rotate: tilt,
              scale: 1.14,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 9, mass: 0.55 }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        )
      })}
    </>
  )
}

export function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '38%'])
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 1.18])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const gridY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%'])
  const subY = useTransform(scrollYProgress, [0, 1], ['0%', '120%'])
  const cueOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])

  return (
    <div ref={ref} className="relative h-[100svh] w-full overflow-hidden">
      <motion.div
        style={{ y: gridY }}
        className="bg-archive-grid absolute inset-0 [mask-image:radial-gradient(120%_100%_at_50%_30%,black,transparent)]"
      />

      {/* corner meta, like an archival plate */}
      <div className="absolute inset-x-0 top-0 grid grid-cols-2 gap-y-3 px-5 pt-6 text-[10px] uppercase tracking-widest text-muted-foreground sm:grid-cols-4 sm:px-8">
        <div>
          <p className="text-foreground">The Hound Dog Archive</p>
          <p>Ref: HDA-1969-77</p>
        </div>
        <div>
          <p className="text-foreground">Location Data</p>
          <p>Memphis · Vegas · Honolulu</p>
        </div>
        <div>
          <p className="text-foreground">Status</p>
          <p>Digitized // Open</p>
        </div>
        <div className="sm:text-right">
          <p className="text-foreground">Catalog</p>
          <p>9 Candids · 5 Cities</p>
        </div>
      </div>

      {/* title */}
      <motion.div
        style={{ y: titleY, scale: titleScale, opacity: titleOpacity }}
        className="absolute inset-0 flex origin-center flex-col items-center justify-center px-4 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-4 text-[11px] uppercase tracking-[0.4em] text-primary"
        >
          Candid Photographs · 1969—1977
        </motion.p>
        <h1 className="font-serif text-[15vw] font-medium leading-[0.86] text-foreground text-balance sm:text-[12vw] lg:text-[10rem]">
          <span className="block">
            <HoverLetters text="ELVIS" />
          </span>
          <span className="block italic">
            <HoverLetters text="CAPTURED" />
          </span>
        </h1>
        <motion.p
          style={{ y: subY }}
          className="mt-6 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground"
        >
          The Definitive Elvis Candid Archive
        </motion.p>
      </motion.div>

      {/* scroll cue */}
      <motion.a
        href="#map"
        style={{ opacity: cueOpacity }}
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>Begin the tour</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.6, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.span>
      </motion.a>
    </div>
  )
}
