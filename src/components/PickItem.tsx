import { EFFORT, LANG_NAME, TAGS, UI } from '../copy.ts'
import type { Pick } from '../lib/data.ts'
import { useLang } from '../lib/i18n.tsx'

export function PickItem({ pick, index }: { pick: Pick; index: number }) {
  const { t, lang } = useLang()
  const e = EFFORT[pick.effort] ?? EFFORT.small
  const claim = pick.source.kind === 'youtube' ? UI.videoClaim : UI.postClaim
  const n = String(index + 1).padStart(2, '0')
  return (
    <article className={'pk' + (index === 0 ? ' pk-first' : '')} id={pick.id} aria-labelledby={pick.id + '-t'}>
      <div className="pk-n" aria-hidden="true">
        {n}
      </div>
      <div className="pk-main">
        <h3 id={pick.id + '-t'}>{t(pick.title)}</h3>
        <p className="pk-what">{t(pick.what)}</p>
        <div className="pk-use">
          <span className="mono">{t(UI.use)}</span>
          <p>{t(pick.use)}</p>
        </div>
      </div>
      <aside className="pk-side">
        <dl className="facts">
          <div>
            <dt>{t(UI.effort)}</dt>
            <dd>
              <span className="dots" aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <i key={i} className={i <= e.n ? 'on' : ''} />
                ))}
              </span>
              {t(e)}
            </dd>
          </div>
          <div>
            <dt>{t(UI.key)}</dt>
            <dd className={pick.needsKey ? 'warn' : ''}>{t(pick.needsKey ? UI.keyYes : UI.keyNo)}</dd>
          </div>
          {pick.claim && (
            <div>
              <dt>{lang === 'ko' ? '근거' : 'Basis'}</dt>
              <dd>
                <span className="claim">{t(claim)}</span>
              </dd>
            </div>
          )}
        </dl>
        <ul className="tags">
          {pick.tags.map((tag) => (
            <li key={tag}>{TAGS[tag] ? t(TAGS[tag]) : tag}</li>
          ))}
        </ul>
        <div className="src">
          <span className="mono">{t(UI.source)}</span>
          <a href={pick.source.url} target="_blank" rel="noopener noreferrer">
            <b>{pick.source.channel}</b>
            <span className="src-t" lang={pick.source.lang}>
              {pick.source.title}
            </span>
            <span className="src-go" aria-hidden="true">
              ↗
            </span>
          </a>
          <span className="src-l">
            {t(UI.original)} {t(LANG_NAME[pick.source.lang] ?? LANG_NAME.en)}
          </span>
        </div>
      </aside>
    </article>
  )
}
