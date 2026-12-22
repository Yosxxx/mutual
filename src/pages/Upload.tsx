import { ArrowRight, Lock } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { ErrorCard } from '@/components/ui/ErrorCard'
import { ProgressCard } from '@/components/ui/ProgressCard'
import { useToast } from '@/components/ui/Toast'
import { EXPORT_PAGE_URL } from '@/lib/instagram/links'
import { parseExport } from '@/lib/instagram/parse'
import { useAnalysis } from '@/lib/store'
import { ParseError } from '@/lib/types'
import type { ExportFileCheck, ParseProgress } from '@/lib/types'
import { formatCount } from '@/lib/utils'

const MIN_READING_MS = 300

type UploadState =
  | { status: 'idle' }
  | { status: 'rejected' } // non-zip chosen: Dropzone error
  | { status: 'selected'; file: File }
  | { status: 'reading'; file: File; progress: ParseProgress }
  | { status: 'error'; kind: 'html' | 'missing-files' | 'unreadable'; fileName: string; files: ExportFileCheck[] }

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function announcement(state: UploadState): string {
  switch (state.status) {
    case 'rejected':
      return 'That file is not a .zip. Choose the .zip file Instagram emailed you.'
    case 'selected':
      return `${state.file.name} selected.`
    case 'reading':
      return `Analyzing ${state.file.name}.`
    case 'error':
      return 'We could not use that export. Choose another file.'
    default:
      return ''
  }
}

export default function Upload() {
  const navigate = useNavigate()
  const toast = useToast()
  const { setAnalysis } = useAnalysis()
  const [state, setState] = useState<UploadState>({ status: 'idle' })
  const mounted = useRef(true)
  const zoneRef = useRef<HTMLDivElement>(null)
  const analyzeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.title = 'Upload · mutual'
  }, [])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // A file dropped beside the dropzone must not make the browser open it and leave the page.
  useEffect(() => {
    const block = (e: DragEvent) => {
      if (e.defaultPrevented || !e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'none'
    }
    window.addEventListener('dragover', block)
    window.addEventListener('drop', block)
    return () => {
      window.removeEventListener('dragover', block)
      window.removeEventListener('drop', block)
    }
  }, [])

  // The dropzone is gone once a file is chosen: keep keyboard focus on the next step.
  const { status } = state
  useEffect(() => {
    if (status === 'selected') analyzeRef.current?.focus()
  }, [status])

  const reset = useCallback(() => {
    setState({ status: 'idle' })
    // Move focus to the fresh dropzone so the picker is one keypress away.
    requestAnimationFrame(() => zoneRef.current?.querySelector<HTMLElement>('[role="button"]')?.focus())
  }, [])

  const analyze = async (file: File) => {
    const startedAt = performance.now()
    setState({ status: 'reading', file, progress: { ratio: 0, step: 'Opening the .zip' } })
    try {
      const result = await parseExport(file, (progress) => {
        if (mounted.current) setState((s) => (s.status === 'reading' ? { ...s, progress } : s))
      })
      const remaining = MIN_READING_MS - (performance.now() - startedAt)
      if (remaining > 0) await wait(remaining)
      if (!mounted.current) return
      setAnalysis(result)
      navigate('/results')
      toast({
        title: 'Export analyzed',
        description: `${formatCount(result.followers.length)} followers · ${formatCount(result.following.length)} following · read on this device`,
      })
    } catch (err) {
      const remaining = MIN_READING_MS - (performance.now() - startedAt)
      if (remaining > 0) await wait(remaining)
      if (!mounted.current) return
      if (err instanceof ParseError) {
        if (err.kind === 'wrong-file') {
          setState({ status: 'rejected' })
        } else {
          setState({ status: 'error', kind: err.kind, fileName: file.name, files: err.files })
        }
      } else {
        setState({ status: 'error', kind: 'unreadable', fileName: file.name, files: [] })
      }
    }
  }

  // Made-up accounts (same set as sample/mutual-sample-export.zip), loaded on demand so they stay out of the first bundle.
  const trySample = async () => {
    const { makeSampleAnalysis } = await import('@/lib/instagram/sample')
    if (!mounted.current) return
    setAnalysis(makeSampleAnalysis())
    navigate('/results')
    toast({ title: 'Sample data loaded', description: 'These are made-up accounts, not your followers.' })
  }

  const reading = state.status === 'reading'
  const selectedFile = state.status === 'selected' || state.status === 'reading' ? state.file : null

  return (
    <main className="mx-auto w-full max-w-[640px] px-6 pb-24 pt-16 sm:pt-24">
      <h1 className="text-[clamp(2.5rem,8vw,3.5rem)] font-medium leading-[1.1] tracking-[-0.04em] text-foreground">
        Drop in your export.
      </h1>
      <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
        The .zip file Instagram emailed you. No need to unzip it first.
      </p>

      <div ref={zoneRef} className="mt-12">
        {state.status === 'reading' ? (
          <ProgressCard fileName={state.file.name} ratio={state.progress.ratio} step={state.progress.step} />
        ) : state.status === 'error' ? (
          <ErrorCard kind={state.kind} fileName={state.fileName} files={state.files} onRetry={reset} />
        ) : (
          <Dropzone
            file={selectedFile}
            error={state.status === 'rejected' ? 'wrong-file' : null}
            onFile={(file) => setState({ status: 'selected', file })}
            onClear={reset}
            onReject={() => setState({ status: 'rejected' })}
          />
        )}
      </div>

      {state.status !== 'error' && !reading && (
        <p className="mt-10 text-[13px] text-muted-foreground">
          Don’t have it yet?{' '}
          <a
            href={EXPORT_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm text-foreground underline underline-offset-2"
          >
            Request your export on Instagram ↗
          </a>{' '}
          or{' '}
          <button
            type="button"
            onClick={() => void trySample()}
            className="cursor-pointer rounded-sm text-foreground underline underline-offset-2"
          >
            try sample data
          </button>
        </p>
      )}

      <div className="mt-10 flex flex-wrap-reverse items-center justify-between gap-x-6 gap-y-4">
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          Processed on this device. Nothing is uploaded.
        </p>
        <Button
          ref={analyzeRef}
          size="lg"
          className="ml-auto"
          trailingIcon={reading ? undefined : ArrowRight}
          disabled={state.status !== 'selected' && !reading}
          aria-disabled={reading || undefined}
          onClick={() => {
            if (state.status === 'selected') void analyze(state.file)
          }}
        >
          {reading ? 'Analyzing…' : 'Analyze'}
        </Button>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement(state)}
      </p>
    </main>
  )
}
