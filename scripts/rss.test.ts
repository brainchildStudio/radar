import { describe, expect, it } from 'vitest'
// @ts-expect-error mjs 스크립트
import { buildFeed, escapeXml, rfc822, sortDigests } from './rss.mjs'

const d = (date: string, ko = '가', en = 'a') => ({
  date,
  generatedAt: `${date}T08:10:00+09:00`,
  headline: { ko, en },
  picks: [{ title: { ko: '제목 & 하나', en: 'T <1>' } }],
})

describe('rss', () => {
  it('최신 날짜가 먼저, 날짜 아닌 항목은 뺀다', () => {
    expect(sortDigests([d('2026-12-05'), d('x'), d('2026-12-07'), d('2026-12-06')]).map((i: { date: string }) => i.date)).toEqual([
      '2026-12-07',
      '2026-12-06',
      '2026-12-05',
    ])
    const xml: string = buildFeed([d('2026-12-05'), d('2026-12-07')], 'ko')
    expect(xml.indexOf('/d/2026-12-07')).toBeLessThan(xml.indexOf('/d/2026-12-05'))
  })
  it('RFC 822 날짜', () => {
    expect(rfc822('2026-12-07T08:10:00+09:00')).toBe('Sun, 06 Dec 2026 23:10:00 +0000')
    expect(rfc822('2026-12-07T08:10:00+09:00')).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} \+0000$/)
  })
  it('XML 이스케이프', () => {
    expect(escapeXml(`<a href="x">&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&apos;&lt;/a&gt;')
    const xml: string = buildFeed([d('2026-12-07')], 'en')
    expect(xml).toContain('T &lt;1&gt;')
    expect(xml).not.toContain('T <1>')
  })
  it('채널 필드와 언어별 링크', () => {
    const ko: string = buildFeed([d('2026-12-07')], 'ko')
    expect(ko).toContain('<language>ko</language>')
    expect(ko).toContain('https://radar.brainchild.studio/d/2026-12-07?lang=ko')
    expect(ko).toContain('<atom:link href="https://radar.brainchild.studio/rss.xml" rel="self"')
    const en: string = buildFeed([d('2026-12-07')], 'en')
    expect(en).toContain('<language>en</language>')
    expect(en).toContain('rss.en.xml')
  })
})
