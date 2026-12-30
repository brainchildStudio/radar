import { useEffect, useRef, useState } from 'react'
import { ABOUT, EFFORT, MAIL, ORIGIN, TAGS, UI } from '../copy.ts'
import { issues as allIssues, type Issue } from '../lib/data.ts'
import { useLang } from '../lib/i18n.tsx'
import '../about.css'

/* 숫자 띠: 호 수, 수집 합계, 써 볼 것 합계, 첫 호 날짜 */
export function aboutStats(list: Issue[]) {
  return {
    issues: list.length,
    collected: list.reduce((n, i) => n + i.stats.total, 0),
    picked: list.reduce((n, i) => n + i.picks.length, 0),
    first: list[0]?.date,
  }
}

type CopyState = 'idle' | 'copied' | 'selected'

/* 복사: clipboard API, 막히면 execCommand, 그래도 안 되면 주소를 선택해 직접 복사하게 한다 */
async function copyText(text: string, fallbackEl: HTMLElement | null): Promise<CopyState> {
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    /* 아래 대체 동작으로 */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    if (ok) return 'copied'
  } catch {
    /* 아래 대체 동작으로 */
  }
  if (fallbackEl) {
    const r = document.createRange()
    r.selectNodeContents(fallbackEl)
    const s = window.getSelection()
    s?.removeAllRanges()
    s?.addRange(r)
  }
  return 'selected'
}

function FeedRow({ label, path }: { label: string; path: string }) {
  const { t } = useLang()
  const url = ORIGIN + path
  const codeRef = useRef<HTMLElement>(null)
  const timer = useRef<number>(0)
  const [state, setState] = useState<CopyState>('idle')
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const onCopy = async () => {
    const s = await copyText(url, codeRef.current)
    setState(s)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2400)
  }
  return (
    <li className="ab-feed">
      <p className="ab-feed-l">{label}</p>
      <code className="ab-feed-u" ref={codeRef}>
        {url}
      </code>
      <div className="ab-feed-a">
        <button type="button" className="ab-btn" onClick={onCopy} data-state={state}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {state === 'copied' ? (
              <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <>
                <rect x="5.2" y="5.2" width="8" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.8 3.4V3.2a1.4 1.4 0 0 0-1.4-1.4H3.8a1.4 1.4 0 0 0-1.4 1.4v5.6a1.4 1.4 0 0 0 1.4 1.4h.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </>
            )}
          </svg>
          <span>{state === 'copied' ? t(ABOUT.copied) : t(ABOUT.copy)}</span>
        </button>
        <a className="ab-btn ab-btn-q" href={path} target="_blank" rel="noopener noreferrer">
          {t(ABOUT.open)}
        </a>
      </div>
      <p className="ab-feed-s" role="status" aria-live="polite">
        {state === 'selected' ? t(ABOUT.selected) : ''}
      </p>
    </li>
  )
}

function Pips({ n }: { n: number }) {
  return (
    <span className="ab-pips" aria-hidden="true">
      {[1, 2, 3].map((k) => (
        <i key={k} className={k <= n ? 'on' : ''} />
      ))}
    </span>
  )
}

export function AboutPage() {
  const { t, lang } = useLang()
  const s = aboutStats(allIssues)
  const num = (n: number) => n.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US')
  return (
    <main id="main" className="ab">
      <section className="wrap ab-hero">
        <div>
          <p className="eyebrow">ABOUT</p>
          <h1>{t(ABOUT.h1)}</h1>
          <p className="lead">{t(ABOUT.lead)}</p>
        </div>
        <div className="ab-nums" role="group" aria-label={t(ABOUT.counts)}>
          <p className="ab-nums-h">
            <span>{t(ABOUT.counts)}</span>
            {s.first && (
              <span>
                {t(ABOUT.sinceFirst)} <time dateTime={s.first}>{s.first}</time>
              </span>
            )}
          </p>
          <dl>
            <div>
              <dt>{t(ABOUT.nIssues)}</dt>
              <dd>{num(s.issues)}</dd>
            </div>
            <div>
              <dt>{t(ABOUT.nCollected)}</dt>
              <dd>{num(s.collected)}</dd>
            </div>
            <div className="is-key">
              <dt>{t(ABOUT.nPicked)}</dt>
              <dd>{num(s.picked)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="wrap ab-sec" aria-labelledby="ab-flow">
        <h2 id="ab-flow" className="ab-h">
          {t(ABOUT.flowH)}
        </h2>
        <ol className="ab-flow">
          {ABOUT.flow.map((f, i) => (
            <li key={i}>
              <span className="ab-no" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{t(f.t)}</h3>
              <p>{t(f.d)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap ab-sec" aria-labelledby="ab-pick">
        <h2 id="ab-pick" className="ab-h">
          {t(ABOUT.criteriaH)}
        </h2>
        <div className="ab-who">
          <h3>{t(ABOUT.readerH)}</h3>
          <p>{t(ABOUT.reader)}</p>
        </div>
        <div className="ab-two">
          <div>
            <h3 className="ab-tag is-keep">{t(ABOUT.keepH)}</h3>
            <ul className="ab-list">
              {ABOUT.keep.map((k, i) => (
                <li key={i}>{t(k)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="ab-tag">{t(ABOUT.dropH)}</h3>
            <ul className="ab-list">
              {ABOUT.drop.map((k, i) => (
                <li key={i}>{t(k)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap ab-sec" aria-labelledby="ab-meta">
        <h2 id="ab-meta" className="ab-h">
          {t(ABOUT.metaH)}
        </h2>
        <p className="ab-note">{t(ABOUT.metaNote)}</p>
        <dl className="ab-meta">
          <div>
            <dt>
              <span className="ab-chip">{t(UI.effort)}</span>
              <span className="ab-eff">
                {Object.entries(EFFORT).map(([k, e]) => (
                  <span key={k} className="ab-lvl">
                    <Pips n={e.n} />
                    {t(e)}
                  </span>
                ))}
              </span>
            </dt>
            <dd>{t(ABOUT.metaEffort)}</dd>
          </div>
          <div>
            <dt>
              <span className="ab-chip">{t(UI.keyYes)}</span>
            </dt>
            <dd>{t(ABOUT.metaKey)}</dd>
          </div>
          <div>
            <dt>
              <span className="ab-chip is-claim">{t(UI.claimPost)}</span>
            </dt>
            <dd>{t(ABOUT.metaClaimPost)}</dd>
          </div>
          <div>
            <dt>
              <span className="ab-chip is-claim">{t(UI.claimVideo)}</span>
            </dt>
            <dd>{t(ABOUT.metaClaimVideo)}</dd>
          </div>
          <div>
            <dt>
              <span className="ab-chip is-claim">{t(UI.sponsored)}</span>
            </dt>
            <dd>{t(ABOUT.metaSponsored)}</dd>
          </div>
          <div>
            <dt>
              <span className="ab-chip">{lang === 'ko' ? '주제' : 'Topic'}</span>
            </dt>
            <dd>
              <span className="ab-tags-note">{t(ABOUT.metaTags)}</span>
              <ul className="ab-tags">
                {Object.values(TAGS).map((tg, i) => (
                  <li key={i}>{t(tg)}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </section>

      <section className="wrap ab-sec" aria-labelledby="ab-sub">
        <div className="ab-sub">
          <div>
            <h2 id="ab-sub" className="ab-h">
              {t(ABOUT.subH)}
            </h2>
            <p className="ab-note">{t(ABOUT.subNote)}</p>
          </div>
          <ul className="ab-feeds">
            <FeedRow label={t(ABOUT.feedKo)} path="/rss.xml" />
            <FeedRow label={t(ABOUT.feedEn)} path="/rss.en.xml" />
          </ul>
        </div>
      </section>

      <section className="wrap ab-sec ab-made" aria-labelledby="ab-made">
        <h2 id="ab-made" className="ab-h">
          {t(ABOUT.madeH)}
        </h2>
        <div>
          <p className="ab-brand">BrainChild</p>
          <p className="ab-note">{t(ABOUT.madeNote)}</p>
          <a className="ab-mail" href={`mailto:${MAIL}`}>
            {MAIL}
          </a>
        </div>
      </section>
    </main>
  )
}
