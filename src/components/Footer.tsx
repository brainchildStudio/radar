import { IG, LINE, MAIL, SITE, STUDIO, TEAM, TH, UI } from '../copy.ts'
import { useLang } from '../lib/i18n.tsx'

/* 바닥줄. 스튜디오·킬른·핀치와 같은 구성 */
export function Footer() {
  const { t } = useLang()
  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-top">
          <div className="ft-brand">
            <b>{t(SITE)}</b>
            <p>{t(LINE)}</p>
          </div>
          <div className="ft-col">
            <h2>{t(UI.madeBy)}</h2>
            <span>BrainChild</span>
          </div>
          <div className="ft-col">
            <h2>{t(UI.contact)}</h2>
            <a href={'mailto:' + MAIL}>{MAIL}</a>
          </div>
          <div className="ft-col">
            <h2>{t(UI.elsewhere)}</h2>
            <a href={IG} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href={TH} target="_blank" rel="noopener noreferrer">
              Threads
            </a>
            <a href={STUDIO} target="_blank" rel="noopener noreferrer">
              BrainChild Studio ↗
            </a>
          </div>
        </div>
        <div className="ft-bot">
          <span>
            © 2026 BrainChild ·{' '}
            <a href={TEAM} target="_blank" rel="noopener noreferrer">
              Brainchild Works ↗
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
