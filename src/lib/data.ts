/* content/<날짜>.json 읽기. 날짜 오름차순으로 세워 호수를 매기고, 이전·다음 호를 구한다 */
export type L = { ko: string; en: string }
export type Lang = 'ko' | 'en'

export interface Pick {
  id: string
  title: L
  what: L
  use: L
  tags: string[]
  effort: 'small' | 'medium' | 'large'
  needsKey: boolean
  claim: boolean
  /* 아래 둘은 2026-12-31 호부터 붙는다. 옛 호에는 없다 */
  sponsored?: boolean
  tool?: { url: string }
  source: { title: string; url: string; channel: string; kind: 'youtube' | 'reddit' | 'hackernews'; lang: Lang }
}

export interface Digest {
  version: number
  date: string
  generatedAt: string
  /* 실제 발행 시각. 옛 호에는 없다 */
  publishedAt?: string
  headline: L
  stats: { total: number; youtube: number; reddit: number; hackernews: number }
  picks: Pick[]
  skipped: number
}

export interface Issue extends Digest {
  /* 1부터. 가장 오래된 호가 1호 */
  no: number
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

export function buildIssues(digests: Digest[]): Issue[] {
  return digests
    .filter((d) => DATE.test(d.date))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d, i) => ({ ...d, no: i + 1 }))
}

export function latest(issues: Issue[]): Issue | undefined {
  return issues[issues.length - 1]
}

/* 메인에 싣는 호 수 */
export const RECENT = 7

/* 메인 피드에 보일 호. 주소의 날짜가 그보다 오래됐으면 그날로 끝나는 묶음 */
export function recentIssues(list: Issue[], focus?: string): Issue[] {
  const recent = list.slice(-RECENT)
  if (!focus || recent.some((i) => i.date === focus)) return recent
  return list.filter((i) => i.date <= focus).slice(-RECENT)
}

/* 지난 호 검색: 머리 문장, 제목, 설명, 원문 제목, 채널 이름 */
export function searchIssues(list: Issue[], query: string): Issue[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter((i) =>
    [i.headline.ko, i.headline.en, ...i.picks.flatMap((p) => [p.title.ko, p.title.en, p.what.ko, p.what.en, p.source.title, p.source.channel])].some((s) =>
      s?.toLowerCase().includes(q),
    ),
  )
}

export function findIssue(issues: Issue[], date: string): Issue | undefined {
  return issues.find((i) => i.date === date)
}

/* 이전 호는 더 오래된 쪽, 다음 호는 더 새로운 쪽 */
export function neighbors(issues: Issue[], date: string): { prev?: Issue; next?: Issue } {
  const at = issues.findIndex((i) => i.date === date)
  if (at < 0) return {}
  return { prev: issues[at - 1], next: issues[at + 1] }
}

const modules = import.meta.glob<Digest>('../../content/*.json', { eager: true, import: 'default' })

export const issues: Issue[] = buildIssues(Object.values(modules))

/* 메인 피드용: 날짜 묶음, 주 묶음, 분야 집계 */
export interface Group {
  key: string
  /* 묶음에 든 호들, 최신이 앞 */
  days: Issue[]
  picks: { pick: Pick; date: string }[]
  /* 거르기와 상관없이 묶음 전체 */
  total: number
  pickedAll: number
}

export function skippedOf(i: Issue): number {
  return Math.max(0, i.stats.total - i.picks.length)
}

/* 월요일 시작 주의 월요일 날짜(UTC 기준 문자열) */
export function weekStart(date: string): string {
  const d = new Date(date + 'T00:00:00Z')
  const back = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - back)
  return d.toISOString().slice(0, 10)
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/* tag 가 null 이면 전체. 고른 것이 없는 묶음은 빼되, 주소로 찾아온 날(keep)은 주제를 거르지 않을 때 남긴다 */
export function groupFeed(list: Issue[], mode: 'day' | 'week', tag: string | null, keep?: string): Group[] {
  const map = new Map<string, Group>()
  for (const day of [...list].sort((a, b) => b.date.localeCompare(a.date))) {
    const key = mode === 'day' ? day.date : weekStart(day.date)
    const g = map.get(key) ?? { key, days: [], picks: [], total: 0, pickedAll: 0 }
    g.days.push(day)
    g.total += day.stats.total
    g.pickedAll += day.picks.length
    for (const pick of day.picks) if (!tag || pick.tags.includes(tag)) g.picks.push({ pick, date: day.date })
    map.set(key, g)
  }
  return [...map.values()].filter((g) => g.picks.length > 0 || (!tag && g.key === keep))
}

/* 분야별 고른 건수, 많은 순 */
export function tagCounts(list: Issue[]): [string, number][] {
  const c = new Map<string, number>()
  for (const i of list) for (const p of i.picks) for (const t of p.tags) c.set(t, (c.get(t) ?? 0) + 1)
  return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/* 지난 호 화면용: 월별로 묶는다. 월은 최신이 앞, 안의 호도 최신이 앞 */
export interface MonthGroup {
  /* YYYY-MM */
  key: string
  days: Issue[]
  picks: number
  total: number
}

export function groupByMonth(list: Issue[]): MonthGroup[] {
  const map = new Map<string, MonthGroup>()
  for (const day of [...list].sort((a, b) => b.date.localeCompare(a.date))) {
    const key = day.date.slice(0, 7)
    const g = map.get(key) ?? { key, days: [], picks: 0, total: 0 }
    g.days.push(day)
    g.picks += day.picks.length
    g.total += day.stats.total
    map.set(key, g)
  }
  return [...map.values()]
}
