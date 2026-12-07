import { Link } from 'react-router'
import { UI } from '../copy.ts'
import { useLang } from '../lib/i18n.tsx'
import type { L } from '../lib/data.ts'

/* 다음 단계 화면 자리표시. 메뉴 링크가 죽지 않게 둔다 */
export function StubPage({ title, note, back = true }: { title: L; note: L; back?: boolean }) {
  const { t, href } = useLang()
  return (
    <main id="main" className="wrap stub">
      <p className="eyebrow">RADAR</p>
      <h1>{t(title)}</h1>
      <p className="lead">{t(note)}</p>
      {back && (
        <Link className="stub-go" to={href('/')}>
          {t(UI.toFeed)}
        </Link>
      )}
    </main>
  )
}
