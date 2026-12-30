import { readFileSync } from 'node:fs'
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
  it('XML 에 못 쓰는 제어 문자와 짝 없는 대리 문자는 지운다', () => {
    const bad = '\u0000\u0008\u000b\u000c\u001f\ufffe\uffff\ud800\udc00\ud800'
    expect(escapeXml(`가${bad}나\t다\n라\r마 \u{1F600}`)).toBe('가\u{10000}나\t다\n라\r마 \u{1F600}')
    const xml: string = buildFeed([d('2026-12-07', `머${bad.slice(0, 7)}리`)], 'ko')
    expect(xml).toContain('<p>머리</p>')
  })
  it('요약에 설명·원문·도구 링크·협찬 표시가 들어가고, http 가 아닌 주소는 뺀다', () => {
    const pick = {
      title: { ko: '도구', en: 'Tool' },
      what: { ko: '하는 일 ]]> <script>', en: 'What' },
      use: { ko: '쓰는 곳', en: 'Use' },
      claim: true,
      sponsored: true,
      source: { url: 'https://example.com/v?a=1&b=2', kind: 'youtube' },
      tool: { url: 'https://github.com/a/b' },
    }
    const bad = { ...pick, sponsored: false, claim: false, source: { url: 'javascript:alert(1)', kind: 'youtube' }, tool: undefined }
    const xml: string = buildFeed([{ ...d('2026-12-31'), picks: [pick, bad] }], 'ko')
    expect(xml).toContain('<description><![CDATA[<p>가</p><ol><li><b>도구</b> (협찬, 영상 주장)<br/>하는 일 ]]&gt; &lt;script&gt;<br/>어디에 쓰나: 쓰는 곳<br/>')
    expect(xml).toContain('<a href="https://example.com/v?a=1&amp;b=2">원문</a> · <a href="https://github.com/a/b">도구 열기</a>')
    expect(xml).not.toContain('javascript:')
    expect(xml.match(/\]\]>/g)).toHaveLength(1)
  })
  it('pubDate 는 실제 발행 시각, guid 는 날짜 그대로', () => {
    const old: string = buildFeed([d('2026-12-07')], 'ko')
    const neu: string = buildFeed([{ ...d('2026-12-07'), publishedAt: '2026-12-07T01:02:03Z' }], 'ko')
    expect(old).toContain('<pubDate>Sun, 06 Dec 2026 23:10:00 +0000</pubDate>')
    expect(neu).toContain('<pubDate>Mon, 07 Dec 2026 01:02:03 +0000</pubDate>')
    for (const xml of [old, neu]) expect(xml).toContain('<guid isPermaLink="false">radar-2026-12-07</guid>')
  })
  it('홈 주소만 넣어도 피드를 찾고 /rss 는 피드로 간다', () => {
    const html = readFileSync('index.html', 'utf8')
    for (const href of ['/rss.xml', '/rss.en.xml']) expect(html).toMatch(new RegExp(`<link rel="alternate" type="application/rss\\+xml"[^>]*href="${href}"`))
    expect(readFileSync('public/_redirects', 'utf8')).toMatch(/^\/rss \/rss\.xml 301$/m)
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
