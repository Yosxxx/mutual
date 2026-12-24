import { ArrowRight, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { ErrorCard, type ErrorKind } from '@/components/ui/ErrorCard'
import { PageLead, PageTitle } from '@/components/ui/PageTitle'
import { ProgressCard } from '@/components/ui/ProgressCard'
import { useToast } from '@/components/ui/Toast'
import { EXPORT_PAGE_URL } from '@/lib/instagram/links'
import { parseExport } from '@/lib/instagram/parse'
import type { SampleSize } from '@/lib/instagram/sample'
import { useAnalysis } from '@/lib/store'
import { ParseError } from '@/lib/types'
import type { Analysis, ExportFileCheck, ParseProgress } from '@/lib/types'
import { formatCount } from '@/lib/utils'

/** Small exports are read in a blink. Showing the progress card at least this long lets people see that it happened. */
const MIN_PROGRESS_MS = 1000

/** Links in running text; on touch screens the padding makes them 44px tall. */
const TEXT_LINK =
  'cursor-pointer rounded-sm text-foreground underline underline-offset-2 pointer-coarse:inline-block pointer-coarse:py-3'

type UploadState =
  | { status: 'idle' }
  | { status: 'rejected' } // the file was not a .zip
  | { status: 'selected'; file: File }
  | { status: 'reading'; name: string; progress: ParseProgress }
  | { status: 'error'; kind: ErrorKind; fileName: string; files: ExportFileCheck[] }

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function stateAfterFailure(error: unknown, file: File): UploadState {
  if (!(error instanceof ParseError)) {
    return { status: 'error', kind: 'unreadable', fileName: file.name, files: [] }
  }
  if (error.kind === 'wrong-file') return { status: 'rejected' }
  return { status: 'error', kind: error.kind, fileName: file.name, files: error.files }
}

/** What screen readers hear. Errors are left out: the dropzone and the error card announce those themselves. */
function announcement(state: UploadState): string {
  if (state.status === 'selected') return `${state.file.name} selected.`
  if (state.status === 'reading') return `Analyzing ${state.name}.`
  return ''
}

/** A file dropped beside the dropzone must not make the browser open it and leave the page. */
function useIgnoreStrayDrops() {
  useEffect(() => {
    const ignore = (event: DragEvent) => {
      const handledByDropzone = event.defaultPrevented
      if (handledByDropzone || !event.dataTransfer?.types.includes('Files')) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'none'
    }
    window.addEventListener('dragover', ignore)
    window.addEventListener('drop', ignore)
    return () => {
      window.removeEventListener('dragover', ignore)
      window.removeEventListener('drop', ignore)
    }
  }, [])
}

/** False once the user has left the page, so a slow read can't pull them back. */
function useIsMounted() {
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  return mounted
}

export default function Upload() {
  const navigate = useNavigate()
  const toast = useToast()
  const { setAnalysis } = useAnalysis()
  const [state, setState] = useState<UploadState>({ status: 'idle' })
  const isMounted = useIsMounted()
  const zoneRef = useRef<HTMLDivElement>(null)
  const analyzeRef = useRef<HTMLButtonElement>(null)
  useIgnoreStrayDrops()

  useEffect(() => {
    document.title = 'Upload · mutual'
  }, [])

  // The file picker is gone once a file is chosen: move keyboard focus to the next step.
  useEffect(() => {
    if (state.status === 'selected') analyzeRef.current?.focus()
  }, [state.status])

  const startOver = () => {
    setState({ status: 'idle' })
    // Focus the new file picker once it's on the page.
    requestAnimationFrame(() => zoneRef.current?.querySelector<HTMLElement>('[role="button"]')?.focus())
  }

  const showProgress = (name: string) => (progress: ParseProgress) => {
    if (isMounted.current) setState({ status: 'reading', name, progress })
  }

  const showResults = (analysis: Analysis, message: { title: string; description: string }) => {
    setAnalysis(analysis)
    navigate('/results')
    toast(message)
  }

  const analyzeFile = async (file: File) => {
    const onProgress = showProgress(file.name)
    onProgress({ ratio: 0, step: 'Opening the .zip' })

    const reading = parseExport(file, onProgress)
    const [outcome] = await Promise.allSettled([reading, wait(MIN_PROGRESS_MS)])
    if (!isMounted.current) return

    if (outcome.status === 'rejected') {
      setState(stateAfterFailure(outcome.reason, file))
      return
    }

    const analysis = outcome.value
    const followers = formatCount(analysis.followers.length)
    const following = formatCount(analysis.following.length)
    showResults(analysis, {
      title: 'Export analyzed',
      description: `${followers} followers · ${following} following · read on this device`,
    })
  }

  const trySample = async (size: SampleSize) => {
    const onProgress = showProgress('Sample data')
    onProgress({ ratio: 0, step: 'Making up accounts' })

    // Loaded on demand, so the made-up accounts stay out of the page's own code.
    const { makeSampleAnalysis } = await import('@/lib/instagram/sample')
    const [analysis] = await Promise.all([makeSampleAnalysis(size, onProgress), wait(MIN_PROGRESS_MS)])
    if (!isMounted.current) return
    showResults(analysis, {
      title: 'Sample data loaded',
      description: 'These are made-up accounts, not your followers.',
    })
  }

  const isReading = state.status === 'reading'
  const isChoosing = !isReading && state.status !== 'error'

  return (
    <main id="main" className="mx-auto w-full max-w-[640px] px-6 pb-24 pt-16 sm:pt-24 lg:pt-14">
      <PageTitle>Drop in your export.</PageTitle>
      <PageLead>The .zip file Instagram emailed you. No need to unzip it first.</PageLead>

      <div ref={zoneRef} className="mt-12">
        {state.status === 'reading' && <ProgressCard name={state.name} progress={state.progress} />}
        {state.status === 'error' && (
          <ErrorCard kind={state.kind} fileName={state.fileName} files={state.files} onRetry={startOver} />
        )}
        {isChoosing && (
          <Dropzone
            file={state.status === 'selected' ? state.file : null}
            rejected={state.status === 'rejected'}
            onFile={(file) => setState({ status: 'selected', file })}
            onReject={() => setState({ status: 'rejected' })}
            onClear={startOver}
          />
        )}
      </div>

      {isChoosing && (
        <div className="mt-10 space-y-2 text-[13px] text-muted-foreground pointer-coarse:mt-6 pointer-coarse:space-y-0">
          <p>
            Don’t have it yet?{' '}
            <a href={EXPORT_PAGE_URL} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
              Request your export on Instagram ↗
            </a>
          </p>
          <p>
            Or try sample data:{' '}
            <button type="button" onClick={() => trySample('average')} className={TEXT_LINK}>
              an average account
            </button>{' '}
            or{' '}
            <button type="button" onClick={() => trySample('huge')} className={TEXT_LINK}>
              millions of followers
            </button>
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap-reverse items-center justify-between gap-x-6 gap-y-4">
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          Processed on this device. Nothing is uploaded.
        </p>
        {/* While reading it is only aria-disabled: a disabled button would lose keyboard focus. */}
        <Button
          ref={analyzeRef}
          size="lg"
          className="ml-auto"
          trailingIcon={isReading ? undefined : ArrowRight}
          disabled={state.status !== 'selected' && !isReading}
          aria-disabled={isReading}
          onClick={() => {
            if (state.status === 'selected') analyzeFile(state.file)
          }}
        >
          {isReading ? 'Analyzing…' : 'Analyze'}
        </Button>
      </div>

      <p role="status" className="sr-only">
        {announcement(state)}
      </p>
    </main>
  )
}
