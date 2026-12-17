import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { SITE, UI } from '../copy.ts'
import { useLang } from '../lib/i18n.tsx'

/* 머리줄: 로고 · 가운데 메뉴 · 한/영. 스크롤하면 떠 있는 알약 모양으로 줄어든다 */
export function TopBar() {
  const { t, lang, setLang, href } = useLang()
  const [float, setFloat] = useState(false)
  useEffect(() => {
    const on = () => setFloat(window.scrollY > 16)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={'top' + (float ? ' is-float' : '')}>
      <div className="top-bar">
        <Link className="logo" to={href('/')} aria-label={t(SITE)}>
          <img src="/icon.webp" alt="" width="26" height="26" />
          <span className="logo-t">{t(SITE)}</span>
        </Link>
        <nav className="nav" aria-label={t(UI.menu)}>
          <NavLink to={href('/')} end>
            {t(UI.issue)}
          </NavLink>
          <NavLink to={href('/archive')}>{t(UI.archive)}</NavLink>
          <NavLink to={href('/about')}>{t(UI.about)}</NavLink>
        </nav>
        <div className="gn-r">
          <div className="lang" role="group" aria-label={t(UI.lang)}>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              EN
            </button>
            <button type="button" aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
              KO
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
