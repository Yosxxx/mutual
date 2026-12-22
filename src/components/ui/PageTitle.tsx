import type { ReactNode } from 'react'

/** The one h1 on Docs, Upload and message pages. Home and Results have their own headline. */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[clamp(2.25rem,7vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">{children}</h1>
  )
}

/** The line under a PageTitle. */
export function PageLead({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-lg text-muted-foreground sm:text-xl">{children}</p>
}

/** A whole page that is just a message and one next step. */
export function PageMessage({ title, lead, action }: { title: string; lead: string; action: ReactNode }) {
  return (
    <main id="main" className="mx-auto flex max-w-[600px] flex-col items-center px-6 pb-24 pt-16 text-center sm:pt-24">
      <PageTitle>{title}</PageTitle>
      <PageLead>{lead}</PageLead>
      <div className="mt-10">{action}</div>
    </main>
  )
}
