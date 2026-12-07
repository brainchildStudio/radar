import { describe, expect, it } from 'vitest'
import { buildIssues, findIssue, issues, latest, neighbors, type Digest } from './data.ts'
import { formatDate, resolveLang, withLang } from './lang.ts'

const d = (date: string): Digest => ({
  version: 1,
  date,
  generatedAt: date + 'T08:00:00+09:00',
  headline: { ko: '가', en: 'a' },
  stats: { total: 1, youtube: 0, reddit: 0, hackernews: 1 },
  picks: [],
  skipped: 1,
})

describe('호 읽기', () => {
  const list = buildIssues([d('2026-12-07'), d('2026-12-05'), d('2026-12-06')])
  it('날짜 오름차순으로 세워 호수를 매긴다', () => {
    expect(list.map((i) => [i.date, i.no])).toEqual([
      ['2026-12-05', 1],
      ['2026-12-06', 2],
      ['2026-12-07', 3],
    ])
  })
  it('가장 최근 호와 날짜 찾기', () => {
    expect(latest(list)?.date).toBe('2026-12-07')
    expect(findIssue(list, '2026-12-06')?.no).toBe(2)
    expect(findIssue(list, '2026-01-01')).toBeUndefined()
  })
  it('이전은 오래된 쪽, 다음은 새로운 쪽, 끝에서는 비어 있다', () => {
    expect(neighbors(list, '2026-12-06')).toMatchObject({ prev: { date: '2026-12-05' }, next: { date: '2026-12-07' } })
    expect(neighbors(list, '2026-12-05').prev).toBeUndefined()
    expect(neighbors(list, '2026-12-07').next).toBeUndefined()
  })
  it('날짜 꼴이 아닌 항목은 뺀다', () => {
    expect(buildIssues([d('x'), d('2026-12-05')])).toHaveLength(1)
  })
  it('content 폴더의 실제 파일을 읽는다', () => {
    expect(issues.length).toBeGreaterThanOrEqual(3)
    expect(issues.every((i) => i.picks.every((p) => p.title.ko && p.title.en))).toBe(true)
  })
})

describe('언어', () => {
  it('주소 > 저장 > 브라우저 순서', () => {
    expect(resolveLang('en', 'ko', 'ko-KR')).toBe('en')
    expect(resolveLang(null, 'en', 'ko-KR')).toBe('en')
    expect(resolveLang(null, null, 'ko-KR')).toBe('ko')
    expect(resolveLang(null, null, 'fr')).toBe('en')
  })
  it('주소로 정한 언어만 링크에 잇는다', () => {
    expect(withLang('/d/2026-12-05', 'ko')).toBe('/d/2026-12-05?lang=ko')
    expect(withLang('/', null)).toBe('/')
  })
  it('날짜 표기', () => {
    expect(formatDate('2026-12-07', 'ko')).toContain('12월')
    expect(formatDate('2026-12-07', 'en')).toContain('Dec')
  })
})
