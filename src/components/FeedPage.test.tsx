import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../lib/i18n.tsx'
import { FeedPage } from './FeedPage.tsx'

/* 열흘치 고정 입력. 마지막 호에만 새 칸(도구 주소, 협찬)이 있고 나머지는 옛 꼴. 3일은 고른 것이 없는 날 */
vi.mock('../lib/data.ts', async (original) => {
  const data = await original<typeof import('../lib/data.ts')>()
  const issues = data.buildIssues(
    Array.from({ length: 10 }, (_, n) => {
      const date = `2026-12-${String(n + 1).padStart(2, '0')}`
      const pick = (id: string, extra: object) => ({
        id,
        title: { ko: `제목 ${id}`, en: `Title ${id}` },
        what: { ko: '설명', en: 'What' },
        use: { ko: '쓰임', en: 'Use' },
        tags: ['tooling'],
        effort: 'small' as const,
        needsKey: false,
        claim: false,
        source: { title: 't', url: 'https://example.com/post', channel: '채널', kind: 'youtube' as const, lang: 'en' as const },
        ...extra,
      })
      return {
        version: 1,
        date,
        generatedAt: `${date}T08:00:00+09:00`,
        headline: { ko: '머리', en: 'Head' },
        stats: { total: 5, youtube: 5, reddit: 0, hackernews: 0 },
        picks:
          n === 9
            ? [pick('new', { sponsored: true, tool: { url: 'https://github.com/a/b' } }), pick('bad', { tool: { url: 'javascript:alert(1)' } })]
            : n === 2
              ? []
              : [pick(date, {})],
        skipped: 4,
      }
    }),
  )
  return { ...data, issues }
})

const page = (lang: string, focus?: string) =>
  renderToString(
    <MemoryRouter initialEntries={[`/?lang=${lang}`]}>
      <LangProvider>
        <FeedPage focus={focus} />
      </LangProvider>
    </MemoryRouter>,
  )

describe('메인 피드', () => {
  it('최근 7호만 그리고 지난 호로 잇는다', () => {
    const h = page('ko')
    expect(h.match(/<section class="grp"/g)).toHaveLength(7)
    expect(h).not.toContain('id="d-2026-12-03"')
    expect(h).toContain('지난 호 전체 보기')
    expect(h).toContain('href="/archive?lang=ko"')
  })
  it('오래된 날짜로 들어오면 그날부터 보이고, 첫 호까지면 첫 호 표시', () => {
    const h = page('ko', '2026-12-02')
    expect(h).toContain('id="d-2026-12-02"')
    expect(h).not.toContain('id="d-2026-12-03"')
    expect(h).toContain('첫 호')
  })
  it('고른 것이 없는 날의 주소는 그날 자리에 안내를 보여 준다', () => {
    const h = page('ko', '2026-12-03')
    expect(h).toContain('id="d-2026-12-03"')
    expect(h).toContain('이날은 고른 것이 없어요.')
    expect(page('en', '2026-12-03')).toContain('Nothing was picked on this day.')
    expect(page('ko', '2026-12-02')).not.toContain('이날은 고른 것이 없어요.')
    expect(page('ko')).not.toContain('이날은 고른 것이 없어요.')
  })
  it('도구 열기와 협찬은 새 칸이 있는 글에만, http 주소만', () => {
    const h = page('ko')
    expect(h.match(/도구 열기/g)).toHaveLength(1)
    expect(h).toContain('href="https://github.com/a/b"')
    expect(h).not.toContain('javascript:')
    expect(h.match(/>협찬</g)).toHaveLength(1)
    const en = page('en')
    expect(en).toContain('Open tool')
    expect(en).toContain('>Sponsored<')
  })
})
