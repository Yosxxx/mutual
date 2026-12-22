import { useEffect } from 'react'
import { ArrowRight, FolderTree, ShieldCheck } from 'lucide-react'
import { ScrollJump } from '@/components/layout/ScrollJump'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { PageLead, PageTitle } from '@/components/ui/PageTitle'
import { EXPORT_PAGE_URL } from '@/lib/instagram/links'

const STEPS = [
  { title: 'Open Instagram’s export page', body: 'Use the button below and log in with the account you want to check.' },
  { title: 'Export your information', body: 'Choose Export your information, then Create export.' },
  { title: 'Choose the options', body: 'Export to device. Followers and following, All time, JSON.' },
  { title: 'Wait for the email', body: 'Usually a few hours, up to 48.' },
  { title: 'Upload the .zip', body: 'Drop it on the Upload page. No need to unzip it.' },
]

const SETTINGS = [
  ['Where', 'Export to device'],
  ['What', 'Followers and following'],
  ['Dates', 'All time'],
  ['Format', 'JSON'],
]

const TREE = `<export>.zip
└── connections/
    └── followers_and_following/
        ├── followers_1.json
        └── following.json`

function Divider() {
  return <hr className="border-0 border-t border-border" />
}

/** Stays beside the steps on wide screens, to copy from while filling in Instagram's form. Step 3 covers phones. */
function Settings() {
  return (
    <aside
      aria-labelledby="settings-title"
      className="hidden rounded-2xl border border-border bg-card p-7 lg:sticky lg:top-8 lg:order-first lg:block lg:w-[280px] lg:shrink-0 lg:self-start"
    >
      <h2 id="settings-title" className="text-lg font-medium">
        Settings to pick
      </h2>
      <dl className="mt-5 space-y-4 text-sm">
        {SETTINGS.map(([name, value]) => (
          <div key={name}>
            <dt className="text-[13px] text-muted-foreground">{name}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export default function Docs() {
  useEffect(() => {
    document.title = 'Docs · mutual'
  }, [])

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[1064px] flex-col gap-8 px-6 pb-24 pt-16 sm:pt-24 lg:flex-row lg:gap-16"
    >
      <div className="min-w-0 flex-1 lg:max-w-[720px]">
        <PageTitle>Export your Instagram data</PageTitle>
        <PageLead>Request your data as JSON, then drop the .zip on the Upload page.</PageLead>

        <div className="mt-10 flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-sm">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          <p>All parsing runs in your browser. Nothing is uploaded.</p>
        </div>

        <div className="mt-16">
          <Divider />
        </div>

        <section aria-labelledby="steps-title" className="mt-16">
          <h2 id="steps-title" className="text-[28px] font-medium leading-tight tracking-tight">
            Step by step
          </h2>
          <ol className="mt-8 space-y-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px]"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[15px] font-medium leading-7">{s.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <ButtonAnchor href={EXPORT_PAGE_URL} variant="outline" size="lg" className="mt-10">
            Open Instagram’s export page
          </ButtonAnchor>
          <p className="mt-4 break-all font-mono text-[13px] text-muted-foreground">
            accountscenter.instagram.com/info_and_permissions
          </p>
        </section>

        <div className="mt-16">
          <Divider />
        </div>

        <section aria-labelledby="zip-title" className="mt-16">
          <h2 id="zip-title" className="flex items-center gap-3 text-[28px] font-medium leading-tight tracking-tight">
            <FolderTree className="size-6 shrink-0" aria-hidden />
            What’s inside the .zip
          </h2>
          <pre className="mt-6 overflow-x-auto rounded-xl border border-border bg-card p-5 font-mono text-[13px] leading-[22px]">
            {TREE}
          </pre>
          <p className="mt-6 text-[13px] text-muted-foreground">
            These two files are enough. If they’re missing, request the export again with Followers and following
            selected.
          </p>
          <ButtonLink to="/upload" size="lg" trailingIcon={ArrowRight} className="mt-12">
            Upload your export
          </ButtonLink>
        </section>
      </div>
      <Settings />
      <ScrollJump />
    </main>
  )
}
