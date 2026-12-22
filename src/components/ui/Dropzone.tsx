import { CircleAlert, File as FileIcon, Upload, X } from 'lucide-react'
import { useId, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from './IconButton'

interface DropzoneProps {
  file: File | null
  error?: 'wrong-file' | null
  onFile: (file: File) => void
  onClear: () => void
  /** Called when a non-.zip file is dropped or picked. */
  onReject?: () => void
  className?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
}

const isZip = (file: File) => /\.zip$/i.test(file.name)

export function Dropzone({ file, error, onFile, onClear, onReject, className }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const helpId = useId()

  const accept = (candidate: File | undefined) => {
    if (!candidate) return
    if (isZip(candidate)) onFile(candidate)
    else onReject?.()
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept=".zip,application/zip"
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={(e) => {
        accept(e.target.files?.[0])
        e.target.value = ''
      }}
    />
  )

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    if (!dragging) setDragging(true)
  }

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return
    setDragging(false)
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    accept(e.dataTransfer.files[0])
  }

  const dropTarget = { onDragEnter: onDragOver, onDragOver, onDragLeave, onDrop }

  if (file) {
    return (
      // Dropping another .zip here replaces the chosen one.
      <div
        {...dropTarget}
        className={cn(
          'flex items-center gap-4 rounded-2xl border p-5 transition-[background-color,border-color] duration-150 sm:p-6',
          dragging ? 'border-brand bg-brand-muted' : 'border-input bg-card',
          className,
        )}
      >
        <FileIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-medium text-foreground">{file.name}</span>
          <span className="font-mono text-xs text-subtle-foreground">{formatBytes(file.size)}</span>
        </div>
        <IconButton aria-label={`Remove ${file.name}`} onClick={onClear} className="size-9">
          <X aria-hidden />
        </IconButton>
      </div>
    )
  }

  const open = () => inputRef.current?.click()

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open()
    }
  }

  const hasError = Boolean(error) && !dragging

  return (
    <>
      {input}
    <div
      role="button"
      tabIndex={0}
      aria-label="Choose your Instagram export .zip file"
      aria-describedby={helpId}
      onClick={open}
      onKeyDown={onKeyDown}
      {...dropTarget}
      className={cn(
        'flex min-h-[250px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-10 text-center transition-[background-color,border-color] duration-150',
        dragging
          ? 'border-brand bg-brand-muted'
          : hasError
            ? 'border-destructive bg-transparent hover:bg-accent'
            : 'border-input bg-transparent hover:border-muted-foreground hover:bg-accent',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'inline-flex size-14 items-center justify-center rounded-full border border-border bg-card',
          dragging ? 'text-brand' : hasError ? 'text-destructive' : 'text-foreground',
        )}
      >
        {hasError ? <CircleAlert className="size-5" /> : <Upload className="size-5" />}
      </span>
      <div id={helpId} className="flex flex-col items-center gap-3">
        {hasError ? (
          <p role="alert" className="max-w-sm text-sm text-destructive">
            That’s not a .zip. Choose the .zip file Instagram emailed you.
          </p>
        ) : (
          <p className="text-sm font-medium text-foreground">{dragging ? 'Drop it here' : 'Drop your .zip here, or browse'}</p>
        )}
      </div>
    </div>
    </>
  )
}
