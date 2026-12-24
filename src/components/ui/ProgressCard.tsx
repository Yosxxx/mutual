import { File as FileIcon } from 'lucide-react'
import type { ParseProgress } from '@/lib/types'

interface ProgressCardProps {
  /** What is being read, usually the file name. */
  name: string
  progress: ParseProgress
}

/** Replaces the dropzone while the zip is being read. */
export function ProgressCard({ name, progress }: ProgressCardProps) {
  const percent = Math.round(progress.ratio * 100)

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-4">
        <FileIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">{name}</span>
        <span aria-hidden className="font-mono text-xs text-muted-foreground">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Reading ${name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%, ${progress.step}`}
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full origin-left rounded-full bg-brand transition-[transform] duration-300 ease-out-soft"
          style={{ transform: `scaleX(${progress.ratio})` }}
        />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{progress.step}</p>
    </div>
  )
}
