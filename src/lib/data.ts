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
  source: { title: string; url: string; channel: string; kind: 'youtube' | 'reddit' | 'hackernews'; lang: Lang }
}

export interface Digest {
  version: number
  date: string
  generatedAt: string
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
