import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from '@/components/layout/Layout'
import { AnalysisProvider } from '@/lib/store'
import { ThemeProvider } from '@/lib/theme'
import Home from '@/pages/Home'

// Home ships in the first bundle; the other pages load when visited.
const Docs = lazy(() => import('@/pages/Docs'))
const Upload = lazy(() => import('@/pages/Upload'))
const Results = lazy(() => import('@/pages/Results'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Kitchen = lazy(() => import('@/pages/Kitchen'))

export default function App() {
  return (
    <ThemeProvider>
      <AnalysisProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="docs" element={<Docs />} />
              <Route path="upload" element={<Upload />} />
              <Route path="results" element={<Results />} />
              {import.meta.env.DEV && <Route path="kitchen" element={<Kitchen />} />}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AnalysisProvider>
    </ThemeProvider>
  )
}
