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

import { groupFeed, tagCounts, weekStart } from './data.ts'

describe('메인 피드 묶음', () => {
  const mk = (date: string, tags: string[][]): Digest => ({
    ...d(date),
    stats: { total: 10, youtube: 0, reddit: 0, hackernews: 10 },
    picks: tags.map((t, i) => ({
      id: date + i,
      title: { ko: 'a', en: 'a' },
      what: { ko: 'a', en: 'a' },
      use: { ko: 'a', en: 'a' },
      tags: t,
      effort: 'small' as const,
      needsKey: false,
      claim: false,
      source: { title: 't', url: 'u', channel: 'c', kind: 'hackernews' as const, lang: 'en' as const },
    })),
  })
  const list = buildIssues([mk('2026-12-05', [['a']]), mk('2026-12-06', [['a', 'b']]), mk('2026-12-07', [['b']])])
  it('월요일 시작 주', () => {
    expect(weekStart('2026-12-07')).toBe('2026-12-07')
    expect(weekStart('2026-12-06')).toBe('2026-11-30')
  })
  it('일 묶음은 최신이 앞, 주 묶음은 월요일로 합친다', () => {
    expect(groupFeed(list, 'day', null).map((g) => g.key)).toEqual(['2026-12-07', '2026-12-06', '2026-12-05'])
    const w = groupFeed(list, 'week', null)
    expect(w.map((g) => [g.key, g.picks.length])).toEqual([['2026-12-07', 1], ['2026-11-30', 2]])
  })
  it('분야로 거르면 빈 묶음은 빠지고 전체 건수는 남는다', () => {
    const g = groupFeed(list, 'day', 'b')
    expect(g.map((x) => x.key)).toEqual(['2026-12-07', '2026-12-06'])
    expect(g[1].pickedAll).toBe(1)
    expect(tagCounts(list)).toEqual([['a', 2], ['b', 2]])
  })
})

import { recentIssues, searchIssues } from './data.ts'

describe('메인은 최근 7호, 지난 호는 검색', () => {
  const list = buildIssues(Array.from({ length: 20 }, (_, n) => d(`2026-12-${String(n + 1).padStart(2, '0')}`)))
  const dates = (l: { date: string }[]) => l.map((i) => i.date.slice(8))
  it('호가 늘어도 7호만', () => {
    expect(dates(recentIssues(list))).toEqual(['14', '15', '16', '17', '18', '19', '20'])
    expect(dates(recentIssues(list, '2026-12-16'))).toEqual(dates(recentIssues(list)))
  })
  it('오래된 날짜 주소는 그날로 끝나는 7호', () => {
    expect(dates(recentIssues(list, '2026-12-10'))).toEqual(['04', '05', '06', '07', '08', '09', '10'])
    expect(dates(recentIssues(list, '2026-12-02'))).toEqual(['01', '02'])
  })
  it('제목·채널을 대소문자 없이 찾고, 빈 검색어는 전부', () => {
    const one = buildIssues([
      {
        ...d('2026-12-05'),
        picks: [
          {
            id: 'x',
            title: { ko: 'Kanti 로 시안', en: 'Mockups with Kanti' },
            what: { ko: '화면', en: 'Screens' },
            use: { ko: '시안', en: 'Drafts' },
            tags: [],
            effort: 'small',
            needsKey: false,
            claim: false,
            source: { title: 'Video', url: 'u', channel: 'Some Channel', kind: 'youtube', lang: 'en' },
          },
        ],
      },
      d('2026-12-06'),
    ])
    expect(dates(searchIssues(one, ' kanti '))).toEqual(['05'])
    expect(dates(searchIssues(one, 'some channel'))).toEqual(['05'])
    expect(searchIssues(one, 'zzz')).toEqual([])
    expect(searchIssues(one, '  ')).toBe(one)
  })
})
