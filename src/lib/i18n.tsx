import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import type { L, Lang } from './data.ts'
import { LANG_KEY, resolveLang, withLang } from './lang.ts'

interface Ctx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (o: L) => string
  href: (path: string) => string
}

const LangCtx = createContext<Ctx | null>(null)

function stored(): string | null {
  try {
    return localStorage.getItem(LANG_KEY)
  } catch {
    return null
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams()
  const q = params.get('lang')
  const explicit: Lang | null = q === 'ko' || q === 'en' ? q : null
  const lang = resolveLang(q, stored(), typeof navigator === 'undefined' ? undefined : navigator.language)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback(
    (l: Lang) => {
      try {
        localStorage.setItem(LANG_KEY, l)
      } catch {
        /* 저장이 막힌 환경에서는 주소만 바꾼다 */
      }
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          p.set('lang', l)
          return p
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )

  const value = useMemo<Ctx>(
    () => ({ lang, setLang, t: (o) => o[lang] ?? o.en, href: (path) => withLang(path, explicit) }),
    [lang, setLang, explicit],
  )
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang(): Ctx {
  const c = useContext(LangCtx)
  if (!c) throw new Error('LangProvider 밖에서 useLang 을 불렀다')
  return c
}
