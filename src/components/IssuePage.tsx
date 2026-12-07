import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { SITE, UI } from '../copy.ts'
import { findIssue, issues, latest, neighbors, type Issue } from '../lib/data.ts'
import { useLang } from '../lib/i18n.tsx'
import { formatDate } from '../lib/lang.ts'
import { PickItem } from './PickItem.tsx'

function setMeta(title: string, desc: string) {
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc)
}

function IssueView({ issue }: { issue: Issue }) {
  const { t, lang, href } = useLang()
  const { prev, next } = neighbors(issues, issue.date)
  const no = String(issue.no).padStart(3, '0')
  const date = formatDate(issue.date, lang)

  useEffect(() => {
    setMeta(`${issue.date} · ${t(SITE)}`, t(issue.headline))
  }, [issue, t])

  return (
    <main id="main" className="issue" tabIndex={-1}>
      <section className="mast">
        <p className="mast-k mono">
          <span>
            {lang === 'ko' ? `${no}${t(UI.no)}` : `${t(UI.no)} ${no}`}
          </span>
          <time dateTime={issue.date}>{date}</time>
        </p>
        <h1>{t(issue.headline)}</h1>
        <p className="stats">
          <span>
            {t(UI.collected)} <b>{issue.stats.total}</b>
          </span>
          <span>
            {t(UI.youtube)} <b>{issue.stats.youtube}</b>
          </span>
          <span>
            {t(UI.hn)} <b>{issue.stats.hackernews}</b>
          </span>
          <span className="stats-to" aria-hidden="true">
            →
          </span>
          <span className="stats-pick">
            {t(UI.tryList)} <b>{issue.picks.length}</b>
          </span>
        </p>
      </section>

      <section className="picks" aria-labelledby="picks-h">
        <div className="picks-h">
          <h2 id="picks-h" className="mono">
            {t(UI.tryList)}
          </h2>
          <p>{t(UI.tryNote)}</p>
        </div>
        {issue.picks.length === 0 ? (
          <p className="empty">{t(UI.emptyPicks)}</p>
        ) : (
          issue.picks.map((p, i) => <PickItem key={p.id} pick={p} index={i} />)
        )}
      </section>

      <p className="skipped">
        <span className="mono">{t(UI.skipped)}</span>
        <b>{lang === 'ko' ? `${issue.skipped}건` : issue.skipped}</b>
        <span className="skipped-n">{t(UI.skippedNote)}</span>
      </p>

      <nav className="pn" aria-label={`${t(UI.prev)} / ${t(UI.next)}`}>
        {prev ? (
          <Link className="pn-a" to={href('/d/' + prev.date)} rel="prev">
            <span className="mono">← {t(UI.prev)}</span>
            <b>{formatDate(prev.date, lang)}</b>
          </Link>
        ) : (
          <span className="pn-a pn-off">
            <span className="mono">← {t(UI.prev)}</span>
            <b>{t(UI.first)}</b>
          </span>
        )}
        {next ? (
          <Link className="pn-a pn-r" to={href('/d/' + next.date)} rel="next">
            <span className="mono">{t(UI.next)} →</span>
            <b>{formatDate(next.date, lang)}</b>
          </Link>
        ) : (
          <span className="pn-a pn-r pn-off">
            <span className="mono">{t(UI.next)} →</span>
            <b>{t(UI.latest)}</b>
          </span>
        )}
      </nav>
    </main>
  )
}

function Notice({ text, link }: { text: string; link?: string }) {
  const { t, href } = useLang()
  return (
    <main id="main" className="issue" tabIndex={-1}>
      <section className="mast">
        <h1>{text}</h1>
        {link && (
          <p className="stats">
            <Link className="pill" to={href('/')}>
              {t(UI.toLatest)}
            </Link>
          </p>
        )}
      </section>
    </main>
  )
}

/* / 은 가장 최근 호, /d/<날짜> 는 그 날짜 호. 같은 화면 */
export function IssuePage({ lost }: { lost?: boolean }) {
  const { date } = useParams()
  const { t } = useLang()
  const issue = lost ? undefined : date ? findIssue(issues, date) : latest(issues)
  if (issue) return <IssueView issue={issue} />
  if (date || lost) return <Notice text={t(UI.missing)} link="/" />
  return <Notice text={t(UI.none)} />
}
