import { Camera } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ComingSoon({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        'bg-archive-grid grain flex h-full w-full flex-col items-center justify-center gap-1.5 bg-secondary text-muted-foreground',
        className,
      )}
    >
      <Camera className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
      <span
        className={cn(
          'uppercase tracking-[0.3em] text-foreground/70',
          compact ? 'text-[8px]' : 'text-[10px]',
        )}
      >
        Coming Soon
      </span>
    </div>
  )
}
