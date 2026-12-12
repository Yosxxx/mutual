import type { MouseEvent } from 'react'
import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { ToastProvider } from '@/components/ui/Toast'
import { Nav } from './Nav'
import { OverlayScrollbar } from './OverlayScrollbar'

function skipToMain(e: MouseEvent<HTMLAnchorElement>) {
  const main = document.querySelector<HTMLElement>('main')
  if (!main) return
  e.preventDefault()
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
  main.focus()
  main.scrollIntoView()
}

/** App shell: skip link, nav, routed page (pages render their own <main>), toast viewport. */
export function Layout() {
  return (
    <ToastProvider>
      <a
        href="#main"
        onClick={skipToMain}
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Nav />
      <OverlayScrollbar />
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </ToastProvider>
  )
}
