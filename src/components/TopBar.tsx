import { Link } from 'react-router'
import { SITE, UI } from '../copy.ts'
import { useLang } from '../lib/i18n.tsx'

/* 머리줄: 로고 · 가운데 메뉴(지난 호·소개는 자리만) · 한/영 */
export function TopBar() {
  const { t, lang, setLang, href } = useLang()
  return (
    <header className="top">
      <div className="top-in">
        <Link className="logo" to={href('/')}>
          <img src="/fav-32.svg" alt="" width="26" height="26" />
          <b>{t(SITE)}</b>
        </Link>
        <nav className="nav" aria-label={t(UI.menu)}>
          <Link to={href('/')} aria-current="page">
            {t(UI.issue)}
          </Link>
          <span className="nav-off" aria-disabled="true" title={t(UI.soon)}>
            {t(UI.archive)}
          </span>
          <span className="nav-off" aria-disabled="true" title={t(UI.soon)}>
            {t(UI.about)}
          </span>
        </nav>
        <div className="seg" role="group" aria-label={t(UI.lang)}>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
            KO
          </button>
        </div>
      </div>
    </header>
  )
}
