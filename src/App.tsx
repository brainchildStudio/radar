import { Route, Routes } from 'react-router'
import { Footer } from './components/Footer.tsx'
import { IssuePage } from './components/IssuePage.tsx'
import { TopBar } from './components/TopBar.tsx'
import { UI } from './copy.ts'
import { useLang } from './lib/i18n.tsx'

export function App() {
  const { t } = useLang()
  return (
    <>
      <a className="skip" href="#main">
        {t(UI.skip)}
      </a>
      <TopBar />
      <Routes>
        <Route path="/" element={<IssuePage />} />
        <Route path="/d/:date" element={<IssuePage />} />
        <Route path="*" element={<IssuePage lost />} />
      </Routes>
      <Footer />
    </>
  )
}
