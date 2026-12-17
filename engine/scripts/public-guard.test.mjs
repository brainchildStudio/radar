import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// 금지어 목록은 임시 HOME 에 두고 검사한다(실제 ~/.config/radar/deny.txt 는 안 읽음)
const home = mkdtempSync(join(tmpdir(), 'radar-guard-'))
mkdirSync(join(home, '.config/radar'), { recursive: true })
writeFileSync(join(home, '.config/radar/deny.txt'), 'Fettle\nkiln\n')
const guard = join(import.meta.dirname, 'public-guard.mjs')

function blocked(headline) {
  const f = join(home, 'x.json')
  writeFileSync(f, JSON.stringify({ headline, picks: [] }))
  try {
    execFileSync('node', [guard, f], { env: { ...process.env, HOME: home }, stdio: 'pipe' })
    return false
  } catch (e) {
    if (e.status !== 1) throw e
    return true
  }
}

test('금지어에 조사·하이픈·괄호가 붙어도 잡음', () => {
  for (const s of ['Fettle로 고쳐요', 'Fettle은 좋아요', 'fettle-mcp 를 써요', '(Fettle)', 'Kiln 2 써요']) expect(blocked(s), s).toBe(true)
})

test('다른 영어 단어 안에 든 것은 통과', () => {
  for (const s of ['Fettled 아님', 'kilnx 아님', 'skiln 아님', '평범한 문장이에요']) expect(blocked(s), s).toBe(false)
})
