import { CircleAlert, File as FileIcon, Upload, X } from 'lucide-react'
import { useId, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from './IconButton'

interface DropzoneProps {
  /** The chosen file, if any. */
  file: File | null
  /** The last file was not a .zip. */
  rejected: boolean
  onFile: (file: File) => void
  /** Called when a file that is not a .zip is dropped or picked. */
  onReject: () => void
  onClear: () => void
}

const isZip = (file: File) => /\.zip$/i.test(file.name)

function formatBytes(bytes: number): string {
  const KB = 1024
  const MB = 1024 * KB
  const GB = 1024 * MB
  if (bytes < KB) return `${bytes} B`
  if (bytes < MB) return `${(bytes / KB).toFixed(0)} KB`
  if (bytes < GB) return `${(bytes / MB).toFixed(1)} MB`
  return `${(bytes / GB).toFixed(1)} GB`
}

/** Drop area and file picker. Once a file is chosen it shows that file; dropping another .zip on it replaces it. */
export function Dropzone({ file, rejected, onFile, onReject, onClear }: DropzoneProps) {
  const [dragging, setDragging] = useState(false)

  const accept = (candidate: File | undefined) => {
    if (!candidate) return
    if (isZip(candidate)) onFile(candidate)
    else onReject()
  }

  const onDragOver = (event: DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    setDragging(true)
  }

  const onDragLeave = (event: DragEvent) => {
    const stillInside = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)
    if (!stillInside) setDragging(false)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    accept(event.dataTransfer.files[0])
  }

  return (
    <div onDragEnter={onDragOver} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      {file ? (
        <ChosenFile file={file} dragging={dragging} onClear={onClear} />
      ) : (
        <FilePicker dragging={dragging} rejected={rejected} onPick={accept} />
      )}
    </div>
  )
}

interface ChosenFileProps {
  file: File
  dragging: boolean
  onClear: () => void
}

function ChosenFile({ file, dragging, onClear }: ChosenFileProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-2xl border p-5 transition-[background-color,border-color] duration-150 sm:p-6',
        dragging ? 'border-brand bg-brand-muted' : 'border-input bg-card',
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

interface FilePickerProps {
  dragging: boolean
  rejected: boolean
  onPick: (file: File | undefined) => void
}

function FilePicker({ dragging, rejected, onPick }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const messageId = useId()
  const showError = rejected && !dragging

  const openPicker = () => inputRef.current?.click()

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    openPicker()
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".zip,application/zip"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          onPick(event.target.files?.[0])
          event.target.value = '' // so picking the same file again still counts as a change
        }}
      />
      <div
        role="button"
        tabIndex={0}
        aria-label="Choose your Instagram export .zip file"
        aria-describedby={messageId}
        onClick={openPicker}
        onKeyDown={onKeyDown}
        className={cn(
          'flex min-h-[250px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-6 py-10 text-center transition-[background-color,border-color] duration-150',
          dragging && 'border-brand bg-brand-muted',
          showError && 'border-destructive hover:bg-accent',
          !dragging && !showError && 'border-input hover:border-muted-foreground hover:bg-accent',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'inline-flex size-14 items-center justify-center rounded-full border border-border bg-card text-foreground',
            dragging && 'text-brand',
            showError && 'text-destructive',
          )}
        >
          {showError ? <CircleAlert className="size-5" /> : <Upload className="size-5" />}
        </span>
        {showError ? (
          <p id={messageId} role="alert" className="max-w-sm text-sm text-destructive">
            That’s not a .zip. Choose the .zip file Instagram emailed you.
          </p>
        ) : (
          <p id={messageId} className="text-sm font-medium text-foreground">
            {dragging ? 'Drop it here' : 'Drop your .zip here, or browse'}
          </p>
        )}
      </div>
    </>
  )
}
