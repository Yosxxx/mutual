import { ArrowRight, Download } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorCard } from '@/components/ui/ErrorCard'
import { FilterChip } from '@/components/ui/FilterChip'
import { IconButton } from '@/components/ui/IconButton'
import { LoadMore } from '@/components/ui/LoadMore'
import { Logo } from '@/components/ui/Logo'
import { NavLink } from '@/components/ui/NavLink'
import { ProgressCard } from '@/components/ui/ProgressCard'
import { ResultRow, ResultRowLoading } from '@/components/ui/ResultRow'
import { SearchField } from '@/components/ui/SearchField'
import { Skeleton } from '@/components/ui/Skeleton'
import { SortMenu } from '@/components/ui/SortMenu'
import { Stat, StatLoading } from '@/components/ui/Stat'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { TextFlip } from '@/components/ui/TextFlip'
import { Tooltip } from '@/components/ui/Tooltip'
import type { SortKey } from '@/lib/types'
import { useTheme } from '@/lib/theme'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-10">
      <h2 className="mb-6 font-mono text-xs uppercase tracking-wider text-subtle-foreground">{title}</h2>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  )
}

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>

/** Dev-only component showcase at /kitchen. */
export default function Kitchen() {
  const toast = useToast()
  const { theme } = useTheme()
  const [tab, setTab] = useState('notBack')
  const [sort, setSort] = useState<SortKey>('oldest')
  const [query, setQuery] = useState('ar')
  const [chip, setChip] = useState('all')
  const [file, setFile] = useState<File | null>(null)
  const [rejected, setRejected] = useState(false)
  const [shown, setShown] = useState(8)
  const [flipPaused, setFlipPaused] = useState(false)

  return (
    <main className="mx-auto w-full max-w-[870px] px-6 pb-32">
      <h1 className="mb-2 text-4xl font-medium tracking-[-0.03em]">Kitchen</h1>
      <p className="mb-8 text-sm text-muted-foreground">Every component, every state. Current theme: {theme}.</p>

      <Section title="Logo">
        <Row>
          <Logo />
          <Logo markOnly />
        </Row>
      </Section>

      <Section title="Button">
        <Row>
          {(['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const).map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </Row>
        <Row>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg" trailingIcon={ArrowRight}>
            Large + icon
          </Button>
          <Button disabled trailingIcon={ArrowRight}>
            Disabled
          </Button>
          <Button variant="ghost" leadingIcon={Download}>
            Export CSV
          </Button>
          <ButtonLink to="/docs" variant="outline">
            Router link
          </ButtonLink>
          <ButtonAnchor href="https://accountscenter.instagram.com/info_and_permissions/" variant="outline">
            External anchor
          </ButtonAnchor>
        </Row>
      </Section>

      <Section title="Badge · Avatar · NavLink · IconButton · Tooltip">
        <Row>
          <Badge variant="brand">Brand</Badge>
          <Badge variant="success">Mutual</Badge>
          <Badge variant="warning">Fan</Badge>
          <Badge>Soon</Badge>
          <Badge variant="destructive">Missing</Badge>
        </Row>
        <Row>
          <Avatar username="lena.travels" />
          <Avatar username="danielk_" />
          <Avatar username="maya" />
        </Row>
        <Row>
          <NavLink to="/docs">Docs</NavLink>
          <NavLink to="/kitchen">Kitchen (active)</NavLink>
          <Tooltip content="Coming soon">
            <span tabIndex={0} aria-disabled="true" className="cursor-not-allowed text-sm text-muted-foreground">
              Hover or focus me
            </span>
          </Tooltip>
          <IconButton aria-label="Example action">
            <Download aria-hidden />
          </IconButton>
        </Row>
      </Section>

      <Section title="Stat">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0">
          <Stat value={1284} label="Followers" />
          <Stat value={1032} label="Following" divider />
          <Stat value={984} label="Mutuals" divider />
          <Stat value={300} label="Fans" divider />
        </div>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0">
          <StatLoading />
          <StatLoading divider />
          <StatLoading divider />
          <StatLoading divider />
        </div>
      </Section>

      <Section title="Tabs · SortMenu · SearchField · FilterChip">
        <Tabs value={tab} onValueChange={setTab}>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-border">
            <TabList aria-label="Result lists">
              <Tab value="notBack" label="Don't follow back" count={48} />
              <Tab value="fans" label="Fans" count={300} />
              <Tab value="mutuals" label="Mutuals" count={984} />
            </TabList>
            <SortMenu value={sort} onChange={setSort} />
            <SearchField value={query} onChange={setQuery} />
          </div>
          <TabPanel value={tab} className="pt-4">
            <Row>
              <FilterChip label="All" count={48} selected={chip === 'all'} onClick={() => setChip('all')} />
              <FilterChip label="Followed over a year ago" count={31} selected={chip === 'year'} onClick={() => setChip('year')} />
            </Row>
          </TabPanel>
        </Tabs>
      </Section>

      <Section title="ResultRow · loading · LoadMore">
        <div>
          <ResultRow index={0} username="lena.travels" meta="Mutual · since 2019" query={query} />
          <ResultRow index={1} username="brightside.co" meta="You followed · 2 weeks ago" query={query} />
          <ResultRow index={2} username="danielk_" meta="Followed you · 2 months ago" query={query} />
          <ResultRowLoading />
          <Skeleton className="mt-4 h-4 w-40" />
        </div>
        <LoadMore shown={shown} total={984} onMore={() => setShown((s) => s + 8)} />
        <LoadMore shown={48} total={48} onMore={() => undefined} />
        <LoadMore shown={40} total={43} onMore={() => undefined} />
        <LoadMore shown={8} total={984} onMore={() => undefined} loading />
      </Section>

      <Section title="EmptyState">
        <EmptyState
          variant="all-clear"
          title="Everyone you follow follows you back."
          description="Nobody to unfollow. Check again with a newer export later."
          action={<ButtonLink to="/upload" variant="outline">Upload a newer export</ButtonLink>}
        />
        <EmptyState
          variant="no-matches"
          title="No usernames match “xyz”."
          action={<Button variant="ghost" onClick={() => setQuery('')}>Clear search</Button>}
        />
      </Section>

      <Section title="Dropzone">
        <Dropzone
          file={file}
          error={rejected ? 'wrong-file' : null}
          onFile={(f) => {
            setRejected(false)
            setFile(f)
          }}
          onClear={() => setFile(null)}
          onReject={() => setRejected(true)}
        />
        <Dropzone file={new File(['x'.repeat(2048)], 'instagram-yosxxx-2026-12-12.zip')} onFile={() => undefined} onClear={() => undefined} />
        <Dropzone file={null} error="wrong-file" onFile={() => undefined} onClear={() => undefined} />
      </Section>

      <Section title="ProgressCard · ErrorCard">
        <ProgressCard fileName="instagram-yosxxx-2026-12-12.zip" ratio={0.62} step="Reading following.json" />
        <ErrorCard kind="missing-files" files={[{ name: 'followers_1.json', status: 'missing' }, { name: 'following.json', status: 'found' }]} onRetry={() => undefined} />
        <ErrorCard kind="html" files={[{ name: 'index.html', status: 'found' }, { name: 'followers_1.json', status: 'missing' }]} onRetry={() => undefined} />
        <ErrorCard kind="unreadable" onRetry={() => undefined} onTryAgain={() => undefined} />
      </Section>

      <Section title="TextFlip">
        <Row>
          <Button variant="outline" aria-pressed={flipPaused} onClick={() => setFlipPaused((p) => !p)}>
            {flipPaused ? 'Resume' : 'Pause'}
          </Button>
          <span className="text-sm text-muted-foreground">Also pauses on hover, focus, hidden tab and off-screen.</span>
        </Row>
        <p className="font-serif text-[clamp(2.75rem,8vw+0.5rem,6rem)] italic leading-[1.2] tracking-[-0.02em]">
          Every profile is a{' '}
          <TextFlip
            className="ml-[0.1em]"
            paused={flipPaused}
            srLabel="Every profile is loyal, fake, a ghost, or a watcher."
            words={[
              { text: 'loyal.', className: 'text-success' },
              { text: 'fake.', className: 'text-warning' },
              { text: 'ghost.', className: 'text-brand' },
              { text: 'watcher.', className: 'text-brand' },
            ]}
          />
        </p>
        <p className="text-lg">
          Your list has{' '}
          <TextFlip paused={flipPaused} interval={1800} words={['mutuals', 'fans', 'ghosts']} className="font-medium" />{' '}
          in it.
        </p>
      </Section>

      <Section title="Toast">
        <Row>
          <Button variant="outline" onClick={() => toast({ title: 'CSV exported', description: 'mutual-notBack-2026-12-12.csv' })}>
            Show toast
          </Button>
          <Button
            variant="outline"
            onClick={() => toast({ title: 'Export analyzed', description: '48 don’t follow back · 300 fans · 984 mutuals' })}
          >
            Show analyzed toast
          </Button>
        </Row>
      </Section>
    </main>
  )
}
