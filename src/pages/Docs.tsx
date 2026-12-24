import { useEffect, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { HoverCard } from '@/components/ui/HoverCard'
import { PageLead, PageTitle } from '@/components/ui/PageTitle'
import { EXPORT_PAGE_URL } from '@/lib/instagram/links'

/** Same names and order as Instagram's export form. */
const SETTINGS = [
  { name: 'Customize information', value: 'Followers and following', note: 'only' },
  { name: 'Date range', value: 'All time' },
  { name: 'Format', value: 'JSON', note: 'not HTML' },
]

const TREE = `<export>.zip
└── connections/
    └── followers_and_following/
        ├── followers_1.json
        └── following.json`

const STEPS: { title: string; body: ReactNode }[] = [
  { title: 'Open Instagram’s export page', body: 'Log in with the account you want to check.' },
  { title: 'Create an export', body: 'Choose Export your information, Create export, then Export to device.' },
  {
    title: 'Set these three options',
    body: (
      <>
        <dl className="my-3 max-w-[440px] divide-y divide-border rounded-xl border border-border bg-card px-4">
          {SETTINGS.map(({ name, value, note }) => (
            <div key={name} className="py-2.5 sm:flex sm:justify-between sm:gap-6">
              <dt>{name}</dt>
              <dd>
                <span className="font-medium text-foreground">{value}</span>
                {note && ` ${note}`}
              </dd>
            </div>
          ))}
        </dl>
        Leave the rest as it is, then choose Start export.
      </>
    ),
  },
  {
    title: 'Wait for the email',
    body: (
      <>
        It can take hours or days. Download the{' '}
        <HoverCard trigger=".zip" label="What’s inside the .zip?">
          <span className="block text-sm font-medium">What’s inside the .zip?</span>
          <code className="mt-3 block overflow-x-auto whitespace-pre rounded-lg border border-border bg-muted p-3 font-mono text-[11px] leading-5 sm:text-xs">
            {TREE}
          </code>
          <span className="mt-3 block text-[13px] text-muted-foreground">mutual only reads these two lists.</span>
        </HoverCard>{' '}
        and don’t unzip it.
      </>
    ),
  },
]

export default function Docs() {
  useEffect(() => {
    document.title = 'Docs · mutual'
  }, [])

  return (
    <main id="main" className="mx-auto w-full max-w-[640px] px-6 pb-24 pt-16 sm:pt-24 lg:pb-10 lg:pt-14">
      <PageTitle>Get your export.</PageTitle>
      <PageLead>Instagram sends you a .zip. mutual reads it in your browser, and nothing is uploaded.</PageLead>

      <ol className="mt-12 space-y-8 lg:mt-10 lg:space-y-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px]"
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-medium leading-7">{s.title}</h2>
              <div className="relative mt-0.5 text-sm text-muted-foreground">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex flex-col gap-4 sm:flex-row lg:mt-10">
        <ButtonAnchor href={EXPORT_PAGE_URL} variant="outline" size="lg">
          Open Instagram’s export page
        </ButtonAnchor>
        <ButtonLink to="/upload" size="lg" trailingIcon={ArrowRight}>
          Upload your export
        </ButtonLink>
      </div>
    </main>
  )
}
