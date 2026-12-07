import { Link } from 'react-router'
import { IG, MAIL, SITE, STUDIO, TEAM, TH, UI } from '../copy.ts'
import { useLang } from '../lib/i18n.tsx'

/* 바닥줄. 스튜디오 사이트와 같은 구성 */
export function Footer() {
  const { t, lang, href } = useLang()
  return (
    <footer className="sf">
      <div className="sf-in">
        <div className="sf-top">
          <div className="sf-brand">
            <Link className="sf-logo" to={href('/')}>
              <img src="/icon.webp" alt="" width="22" height="22" />
              {t(SITE)}
            </Link>
            <p>{t(UI.tagline)}</p>
          </div>
          <nav className="sf-col" aria-label={t(UI.radar)}>
            <h2>{t(UI.radar)}</h2>
            <Link to={href('/')}>{t(UI.issue)}</Link>
            <Link to={href('/archive')}>{t(UI.archive)}</Link>
            <Link to={href('/about')}>{t(UI.about)}</Link>
            <a href={lang === 'ko' ? '/rss.xml' : '/rss.en.xml'}>RSS</a>
          </nav>
          <nav className="sf-col" aria-label={t(UI.studio)}>
            <h2>{t(UI.studio)}</h2>
            <a href={STUDIO} target="_blank" rel="noopener noreferrer">
              BrainChild Studio ↗
            </a>
          </nav>
          <div className="sf-col">
            <h2>{t(UI.madeBy)}</h2>
            <span className="sf-txt">BrainChild</span>
            <h3>{t(UI.contact)}</h3>
            <a href={'mailto:' + MAIL}>{MAIL}</a>
          </div>
        </div>
        <div className="sf-bot">
          <span className="sf-copy">
            © 2026 BrainChild ·{' '}
            <a href={TEAM} target="_blank" rel="noopener noreferrer">
              Brainchild Works ↗
            </a>
          </span>
          <span className="sf-soc">
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={TH} target="_blank" rel="noopener noreferrer" aria-label="Threads">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.4-3.9-2.6 0-4.3 1.9-4.3 4.7 0 3 1.9 4.9 4.6 4.9 2.4 0 4-1.4 4-3.4 0-1.9-1.6-3-3.7-3-1.9 0-3 .9-3 2.1 0 1.1.9 1.8 2.1 1.8 1.7 0 2.8-1.5 2.7-4.4" />
                <path d="M19.5 8.5C18.3 5 15.6 3 12 3 6.8 3 3.5 6.8 3.5 12S6.8 21 12 21c3.6 0 6.3-1.8 7.4-5" />
              </svg>
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
