import { useEffect } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router'
import { issues } from './lib/data.ts'
import { AboutPage } from './components/AboutPage.tsx'
import { ArchivePage } from './components/ArchivePage.tsx'
import { Footer } from './components/Footer.tsx'
import { FeedPage } from './components/FeedPage.tsx'
import { StubPage } from './components/StubPage.tsx'
import { TopBar } from './components/TopBar.tsx'
import { SITE, UI } from './copy.ts'
import { useLang } from './lib/i18n.tsx'

/* RSS 링크(/d/<날짜>)는 피드에서 그날 묶음으로 내려 줘요 */
function DayPage() {
  const { date } = useParams()
  if (!date || !issues.some((i) => i.date === date)) return <StubPage title={UI.lost} note={UI.lostNote} />
  return <FeedPage focus={date} />
}

/* 화면마다 탭 제목을 다르게 */
function useTitle() {
  const { t } = useLang()
  const { pathname } = useLocation()
  useEffect(() => {
    const site = t(SITE)
    const day = pathname.match(/^\/d\/(\d{4}-\d{2}-\d{2})$/)?.[1]
    const page =
      pathname === '/archive' ? t(UI.archive) : pathname === '/about' ? t(UI.about) : day ? day : pathname === '/' ? '' : t(UI.lost)
    document.title = page ? `${page} · ${site}` : site
  }, [pathname, t])
}

export function App() {
  const { t } = useLang()
  useTitle()
  return (
    <>
      <a className="skip" href="#main">
        {t(UI.skip)}
      </a>
      <TopBar />
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/d/:date" element={<DayPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<StubPage title={UI.lost} note={UI.lostNote} />} />
      </Routes>
      <Footer />
    </>
  )
}
