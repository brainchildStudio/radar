import { useState } from 'react'
import { Link } from 'react-router'
import { ARCHIVE, UI } from '../copy.ts'
import { groupByMonth, issues, searchIssues, type Issue } from '../lib/data.ts'
import { useLang } from '../lib/i18n.tsx'
import { monthDay, weekday } from '../lib/lang.ts'
import '../archive.css'

const newestDate = issues.length ? issues[issues.length - 1].date : ''

function monthTitle(key: string, lang: 'ko' | 'en') {
  const [y, m] = key.split('-')
  return lang === 'ko' ? `${y}년 ${+m}월` : new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${key}-15T12:00:00Z`))
}

function Row({ issue }: { issue: Issue }) {
  const { t, lang, href } = useLang()
  const picked = issue.picks.length
  const titles = issue.picks.map((p) => t(p.title))
  const stats = lang === 'ko' ? `수집 ${issue.stats.total}건 중 ${picked}건을 골랐어요` : `${picked} of ${issue.stats.total} picked`
  return (
    <li>
      <Link className="ar-row" to={href(`/d/${issue.date}`)} aria-label={[`${monthDay(issue.date, lang)} ${weekday(issue.date, lang)}`, t(ARCHIVE.open), ...titles, stats].join(', ')}>
        <span className="ar-date">
          <b>{+issue.date.slice(8)}</b>
          <span>{weekday(issue.date, lang)}</span>
        </span>
        <span className="ar-body">
          {issue.date === newestDate && <span className="ar-new">{t(ARCHIVE.latest)}</span>}
          {titles.length ? (
            titles.map((x, i) => (
              <span className="ar-t" key={i}>
                {x}
              </span>
            ))
          ) : (
            <span className="ar-t is-mut">{t(issue.headline)}</span>
          )}
        </span>
        <span className="ar-n" aria-hidden="true">
          <span className="ar-fig">
            <b>{picked}</b>
            <span>/ {issue.stats.total}</span>
          </span>
          <span className="ar-bar">
            <i style={{ flex: picked }} />
            <i className="is-off" style={{ flex: Math.max(0, issue.stats.total - picked) }} />
          </span>
        </span>
        <svg className="ar-go" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </li>
  )
}

export function ArchivePage() {
  const { t, lang } = useLang()
  const [query, setQuery] = useState('')
  const found = searchIssues(issues, query)
  const months = groupByMonth(found)
  const searching = query.trim() !== ''
  const totalPicks = issues.reduce((n, i) => n + i.picks.length, 0)
  return (
    <main id="main" className="archive">
      <section className="wrap ar-head">
        <p className="eyebrow">ARCHIVE</p>
        <h1>{t(ARCHIVE.h1)}</h1>
        <p className="lead">{t(ARCHIVE.lead)}</p>
        {issues.length > 0 && (
          <p className="ar-sum">
            <span>
              <b>{issues.length}</b> {t(ARCHIVE.total)}
            </span>
            <span>
              <b>{totalPicks}</b> {t(ARCHIVE.picked)}
            </span>
          </p>
        )}
        {issues.length > 0 && (
          <div className="ar-find">
            <label htmlFor="ar-q">{t(ARCHIVE.find)}</label>
            <input id="ar-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(ARCHIVE.findHint)} autoComplete="off" />
            <p role="status" aria-live="polite">
              {searching && found.length > 0 ? (lang === 'ko' ? `${found.length}개 호` : `${found.length} issues`) : ''}
              {searching && found.length === 0 ? t(ARCHIVE.noMatch) : ''}
            </p>
          </div>
        )}
      </section>
      <section className="wrap ar-list">
        {issues.length === 0 && <p className="empty">{t(ARCHIVE.empty)}</p>}
        {months.map((g) => (
          <section className="ar-mon" key={g.key} aria-labelledby={`m-${g.key}`}>
            <header className="ar-ms">
              <h2 id={`m-${g.key}`}>{monthTitle(g.key, lang)}</h2>
              <p>{lang === 'ko' ? `${g.days.length}개 호` : `${g.days.length} issues`}</p>
              <p className="ar-mc">{lang === 'ko' ? `${g.total}건 중 ${g.picks}건` : `${g.picks} of ${g.total}`}</p>
            </header>
            <ol className="ar-rows">
              {g.days.map((d) => (
                <Row key={d.date} issue={d} />
              ))}
            </ol>
          </section>
        ))}
        {!searching && months.length > 0 && <p className="ar-end">{t(UI.firstIssue)} {issues[0].date}</p>}
      </section>
    </main>
  )
}
