import { CircleAlert } from 'lucide-react'
import type { ExportFileCheck } from '@/lib/types'
import { Badge } from './Badge'
import { EXPORT_PAGE_URL } from '@/lib/instagram/links'
import { Button, ButtonAnchor } from './Button'

type ErrorKind = 'missing-files' | 'html' | 'unreadable'

interface ErrorCardProps {
  kind: ErrorKind
  /** The file the user picked; stays visible so they know which one failed. */
  fileName?: string
  /** Optional checklist of expected files. */
  files?: ExportFileCheck[]
  /** "Choose another file" (resets). */
  onRetry: () => void
}

const COPY: Record<ErrorKind, { title: string; description: string }> = {
  'missing-files': {
    title: 'This export is missing a list.',
    description: 'mutual needs both your followers and who you follow. Request a new export with Followers and following selected.',
  },
  html: {
    title: 'This export is in HTML, not JSON.',
    description: 'mutual can only read the JSON format. Request a new export and pick JSON as the format.',
  },
  unreadable: {
    title: 'We couldn’t open this .zip.',
    description: 'It may be damaged or still downloading. Download it again from Instagram’s email, then try again.',
  },
}

/** Replaces the dropzone when an export can't be used. Destructive edge + icon, no red fill. */
export function ErrorCard({ kind, fileName, files = [], onRetry }: ErrorCardProps) {
  const { title, description } = COPY[kind]
  return (
    <div role="alert" className="rounded-2xl border border-destructive bg-card p-6">
      <div className="flex items-start gap-4">
        <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive-muted text-destructive">
          <CircleAlert className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className="pt-1 text-[15px] font-medium leading-6 text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          {fileName && (
            <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
              {fileName}
            </p>
          )}
        </div>
      </div>
      {files.length > 0 && (
        <ul className="mt-5 border-t border-border">
          {files.map((f) => (
            <li key={f.name} className="flex items-center justify-between gap-3 border-b border-border py-3">
              <span className="min-w-0 truncate font-mono text-xs text-foreground">{f.name}</span>
              {f.status === 'found' ? (
                <Badge variant="secondary">Found</Badge>
              ) : (
                <Badge variant="destructive">
                  <span aria-hidden className="size-1.5 rounded-full bg-destructive" />
                  Missing
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap-reverse items-center justify-end gap-3">
        {kind !== 'unreadable' && (
          <ButtonAnchor variant="ghost" href={EXPORT_PAGE_URL}>
            Open Instagram’s export page
          </ButtonAnchor>
        )}
        <Button variant="outline" onClick={onRetry}>
          Choose another file
        </Button>
      </div>
    </div>
  )
}
