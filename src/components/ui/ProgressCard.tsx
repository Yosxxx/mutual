import { File as FileIcon } from 'lucide-react'

interface ProgressCardProps {
  fileName: string
  /** 0..1, real progress. */
  ratio: number
  step: string
}

/** Replaces the dropzone while the zip is being read. */
export function ProgressCard({ fileName, ratio, step }: ProgressCardProps) {
  const clamped = Math.min(1, Math.max(0, ratio))
  const percent = Math.round(clamped * 100)

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-4">
        <FileIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">{fileName}</span>
        <span aria-hidden className="font-mono text-xs text-muted-foreground">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Reading ${fileName}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%, ${step}`}
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full origin-left rounded-full bg-brand transition-[transform] duration-300 ease-out-soft"
          style={{ transform: `scaleX(${clamped})` }}
        />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{step}</p>
    </div>
  )
}
