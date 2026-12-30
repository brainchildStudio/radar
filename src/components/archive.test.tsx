import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { LangProvider } from '../lib/i18n.tsx'
import { ArchivePage } from './ArchivePage.tsx'
import { groupByMonth, issues } from '../lib/data.ts'

describe('지난 호 화면', () => {
  it('호마다 /d/<날짜> 링크를 그린다', () => {
    const html = renderToString(
      <MemoryRouter initialEntries={['/archive?lang=ko']}>
        <LangProvider>
          <ArchivePage />
        </LangProvider>
      </MemoryRouter>,
    )
    for (const i of issues) expect(html).toContain(`/d/${i.date}`)
    expect(html).toContain('지난 호')
  })
  it('제목을 전부 싣고 링크 이름에도 넣는다. 검색칸이 있다', () => {
    const html = renderToString(
      <MemoryRouter initialEntries={['/archive?lang=ko']}>
        <LangProvider>
          <ArchivePage />
        </LangProvider>
      </MemoryRouter>,
    )
    const attr = (v: string) => renderToString(<i title={v} />).slice('<i title="'.length, -'"></i>'.length)
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join('\n')
    for (const i of issues)
      for (const p of i.picks) {
        expect(html).toContain(`>${attr(p.title.ko)}</span>`)
        expect(labels).toContain(attr(p.title.ko))
      }
    expect(html).toContain('type="search"')
  })
  it('월별로 최신이 앞', () => {
    const g = groupByMonth(issues)
    expect(g[0].days[0].date).toBe(issues[issues.length - 1].date)
  })
})
