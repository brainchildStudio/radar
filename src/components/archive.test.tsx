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
  it('월별로 최신이 앞', () => {
    const g = groupByMonth(issues)
    expect(g[0].days[0].date).toBe(issues[issues.length - 1].date)
  })
})
