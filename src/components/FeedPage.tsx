import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { EFFORT, TAGS, UI } from '../copy.ts'
import { addDays, groupFeed, issues, latest, recentIssues, skippedOf, tagCounts, type Issue } from '../lib/data.ts'
import { useLang } from '../lib/i18n.tsx'
import { monthDay, monthOnly, weekday } from '../lib/lang.ts'

const CHART_DAYS = 7

function Ext() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 8.5l5-5M4 3.5h4.5V8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* 날짜별 수집 막대: 고른 것 1칸 = 1건, 넘긴 것 1칸 = 3건 */
function Strip({ days }: { days: Issue[] }) {
  const { t, lang } = useLang()
  const first = days[0]
  const last = days[days.length - 1]
  return (
    <div className="strip">
      <p className="strip-h">
        <span>{t(UI.byDay)}</span>
        <span>
          {monthDay(first.date, lang)} → {monthDay(last.date, lang)}
        </span>
      </p>
      <ol>
        {days.map((d, i) => {
          const picked = d.picks.length
          const skipped = skippedOf(d)
          const off = Math.ceil(skipped / 3)
          const newMonth = i === 0 || d.date.slice(5, 7) !== days[i - 1].date.slice(5, 7)
          const label = `${monthDay(d.date, lang)}, ${lang === 'ko' ? `수집 ${d.stats.total}건 중 ${picked}건을 골랐어요` : `${picked} of ${d.stats.total} picked`}`
          return (
            <li key={d.date}>
              <span className="sd" role="img" aria-label={label}>
                <span className="sd-n">
                  <b>{picked}</b> / {d.stats.total}
                </span>
                <span className="sd-stack">
                  {Array.from({ length: off }, (_, k) => (
                    <i key={'o' + k} className="is-off" />
                  ))}
                  {Array.from({ length: picked }, (_, k) => (
                    <i key={'p' + k} />
                  ))}
                </span>
                <span className="sd-d">{+d.date.slice(8)}</span>
                {newMonth && <span className="sd-m">{monthOnly(d.date, lang)}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="legend">
        <span>
          <i />
          {t(UI.legendPick)}
        </span>
        <span>
          <i className="is-off" />
          {t(UI.legendSkip)}
        </span>
      </p>
    </div>
  )
}

export function FeedPage({ focus }: { focus?: string } = {}) {
  const { t, lang, href } = useLang()
  useEffect(() => {
    if (!focus) return
    const el = document.getElementById(`d-${focus}`)
    if (!el) return
    el.scrollIntoView({ block: 'start' })
    // 웹 글꼴이 늦게 오면 위쪽 높이가 줄어 첫 제목이 고정 줄 밑으로 밀린다. 그 사이 손대지 않았으면 다시 맞춘다
    const y = window.scrollY
    let live = true
    document.fonts?.ready.then(() => {
      if (live && Math.abs(window.scrollY - y) < 2) el.scrollIntoView({ block: 'start' })
    })
    return () => {
      live = false
    }
  }, [focus])
  const [tag, setTag] = useState<string | null>(null)
  const [mode, setMode] = useState<'day' | 'week'>('day')
  const [stuck, setStuck] = useState(false)
  const mark = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mark.current) return
    const io = new IntersectionObserver((e) => setStuck(!e[0].isIntersecting), { rootMargin: '-79px 0px 0px 0px' })
    io.observe(mark.current)
    return () => io.disconnect()
  }, [])

  const newest = latest(issues)
  // 집 PC 가 쉰 날에도 예전 호가 「오늘」로 보이지 않게, 하루 넘게 비면 「마지막 호」로 적는다
  const todayKst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)
  const stale = !!newest && addDays(newest.date, 1) < todayKst
  const list = useMemo(() => recentIssues(issues, focus), [focus])
  const counts = useMemo(() => tagCounts(list), [list])
  const totalPicks = list.reduce((n, i) => n + i.picks.length, 0)
  const groups = useMemo(() => groupFeed(list, mode, tag, mode === 'day' ? focus : undefined), [list, mode, tag, focus])
  const shown = groups.reduce((n, g) => n + g.picks.length, 0)
  const tagName = (k: string) => (TAGS[k] ? t(TAGS[k]) : k)
  const chartDays = issues.slice(-CHART_DAYS)
  const oldest = issues[0]
  const hasOlder = list[0] !== oldest

  let n = 0
  return (
    <main id="main">
      {newest ? (
        <>
          <section className="wrap lead-in">
            <div>
              <p className="eyebrow">
                RADAR · <time dateTime={newest.date}>{stale ? t(UI.lastIssue) + ' ' : ''}{monthDay(newest.date, lang)}</time>
              </p>
              <h1>{t(UI.h1)}</h1>
              <p className="lead">{t(newest.headline)}</p>
              <div className="stats">
                <div>
                  <b>{newest.stats.total}</b>
                  <span>{t(UI.collected)}</span>
                </div>
                <div>
                  <b>{newest.picks.length}</b>
                  <span>{t(UI.tryList)}</span>
                </div>
                <div>
                  <b>{skippedOf(newest)}</b>
                  <span>{t(UI.skipped)}</span>
                </div>
              </div>
              <a className="rss" href={lang === 'ko' ? '/rss.xml' : '/rss.en.xml'}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="3.6" cy="12.4" r="1.6" fill="currentColor" />
                  <path d="M2.2 7.2a6.6 6.6 0 0 1 6.6 6.6M2.2 2.6A11.2 11.2 0 0 1 13.4 13.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                <span>{t(UI.rss)}</span>
                <code>{lang === 'ko' ? '/rss.xml' : '/rss.en.xml'}</code>
              </a>
            </div>
            <Strip days={chartDays} />
          </section>
          <div id="bar-mark" ref={mark} aria-hidden="true" />
          <div className={'bar' + (stuck ? ' is-stuck' : '')}>
            <div className="wrap" role="group" aria-label={t(UI.topics)}>
              <button type="button" className="fc" data-filter="all" aria-pressed={tag === null} onClick={() => setTag(null)}>
                <span>{t(UI.all)}</span>
                <span className="fc-c">{totalPicks}</span>
              </button>
              {counts.map(([k, c]) => (
                <button key={k} type="button" className="fc" aria-pressed={tag === k} onClick={() => setTag(k)}>
                  <span>{tagName(k)}</span>
                  <span className="fc-c">{c}</span>
                </button>
              ))}
            </div>
          </div>
          <section className="list">
            <div className="wrap">
              <div className="lbar">
                <p className="result" aria-live="polite">
                  <b>
                    {tag ? tagName(tag) + ' ' : ''}
                    {lang === 'ko' ? `써 볼 것 ${shown}건` : `${shown} to try`}
                  </b>
                </p>
                <div className="gsel">
                  <span>{t(UI.group)}</span>
                  <div className="seg" role="group" aria-label={t(UI.group)}>
                    <button type="button" aria-pressed={mode === 'day'} onClick={() => setMode('day')}>
                      {t(UI.day)}
                    </button>
                    <button type="button" aria-pressed={mode === 'week'} onClick={() => setMode('week')}>
                      {t(UI.week)}
                    </button>
                  </div>
                </div>
              </div>
              <div>
                {groups.length === 0 && <p className="empty">{t(UI.emptyFilter)}</p>}
                {groups.map((g) => {
                  const title = mode === 'day' ? monthDay(g.key, lang) : `${monthDay(g.key, lang)} ~ ${monthDay(addDays(g.key, 6), lang)}`
                  const sub = mode === 'day' ? weekday(g.key, lang) : lang === 'ko' ? `${g.days.length}개 호` : `${g.days.length} issues`
                  return (
                    <section className="grp" key={mode + g.key} id={mode === 'day' ? `d-${g.key}` : undefined} aria-label={title}>
                      <header className="grp-h">
                        <div className="grp-s">
                          <h2>{title}</h2>
                          <p className="grp-m">
                            <span>{sub}</span>
                            <b className="gc">{lang === 'ko' ? `써 볼 것 ${g.picks.length}` : `${g.picks.length} to try`}</b>
                          </p>
                          <span
                            className="mix"
                            role="img"
                            aria-label={lang === 'ko' ? `수집 ${g.total}건 중 ${g.pickedAll}건` : `${g.pickedAll} of ${g.total} collected`}
                          >
                            <i style={{ flex: g.pickedAll }} />
                            <i className="is-off" style={{ flex: Math.max(0, g.total - g.pickedAll) }} />
                          </span>
                          <p className="mix-t">{lang === 'ko' ? `${g.total}건 중 ${g.pickedAll}건` : `${g.pickedAll} of ${g.total}`}</p>
                        </div>
                      </header>
                      {g.picks.length === 0 && <p className="empty">{t(UI.emptyDay)}</p>}
                      <ol className="rows">
                        {g.picks.map(({ pick: p, date }) => (
                          <li key={p.id} style={{ ['--i' as string]: Math.min(n++, 14) }}>
                            <article className="row">
                              <h3 className="r-t">{t(p.title)}</h3>
                              <p className="r-w">{t(p.what)}</p>
                              <p className="r-u">
                                <span className="r-l">{t(UI.use)}</span>
                                <span>{t(p.use)}</span>
                              </p>
                              <p className="r-m">
                                <span>
                                  <a href={p.source.url} className="m-src" target="_blank" rel="noopener noreferrer">
                                    {p.source.channel}
                                    <Ext />
                                  </a>
                                </span>
                                {p.tool && /^https?:\/\//i.test(p.tool.url) && (
                                  <span>
                                    <a href={p.tool.url} className="m-tool" target="_blank" rel="noopener noreferrer">
                                      {t(UI.openTool)}
                                      <Ext />
                                    </a>
                                  </span>
                                )}
                                {p.sponsored && (
                                  <span className="claim" title={t(UI.sponsoredTip)}>
                                    {t(UI.sponsored)}
                                  </span>
                                )}
                                {mode === 'week' && <span className="r-d">{monthDay(date, lang)}</span>}
                                <span>
                                  {t(UI.effort)} {t(EFFORT[p.effort] ?? EFFORT.small)}
                                </span>
                                {p.needsKey && <span>{t(UI.keyYes)}</span>}
                                {p.claim && (
                                  <span className="claim" title={t(UI.claimTip)}>
                                    {t(p.source.kind === 'youtube' ? UI.claimVideo : UI.claimPost)}
                                  </span>
                                )}
                                <span className="r-tags">{p.tags.map(tagName).join(' · ')}</span>
                              </p>
                            </article>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )
                })}
                {oldest && (
                  <p className="end">
                    <i aria-hidden="true" />
                    {hasOlder ? (
                      <Link to={href('/archive')}>{t(UI.olderIssues)}</Link>
                    ) : (
                      <>
                        <span>{t(UI.firstIssue)}</span>
                        <time dateTime={oldest.date}>{oldest.date}</time>
                      </>
                    )}
                  </p>
                )}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="wrap stub">
          <p className="eyebrow">RADAR</p>
          <h1>{t(UI.h1)}</h1>
          <p className="lead">{t(UI.none)}</p>
        </section>
      )}
    </main>
  )
}
