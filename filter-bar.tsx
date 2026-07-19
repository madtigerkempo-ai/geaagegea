'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon, Volume2, VolumeX } from 'lucide-react'
import { toggleSound } from '@/lib/sound'

function ThemeToggle() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])
  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // ignore
    }
  }
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode (darkroom)'}
      className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:text-primary"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}

function SoundToggle() {
  const [on, setOn] = useState(false)
  return (
    <button
      onClick={() => setOn(toggleSound())}
      aria-label={on ? 'Mute ambient sound' : 'Enable ambient sound'}
      className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:text-primary"
    >
      {on ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  )
}

export function ArchiveControls() {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex gap-2 sm:right-6 sm:top-6">
      <ThemeToggle />
      <SoundToggle />
    </div>
  )
}
