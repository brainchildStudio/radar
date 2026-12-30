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

function run(data) {
  const f = join(home, 'y.json')
  writeFileSync(f, JSON.stringify(data))
  try {
    execFileSync('node', [guard, f], { env: { ...process.env, HOME: home }, stdio: 'pipe' })
    return 'ok'
  } catch (e) {
    if (e.status !== 1) throw e
    return String(e.stdout)
  }
}

test('도구 주소의 이름@버전은 메일로 보지 않고, 다른 곳의 메일과 금지어는 그대로 잡음', () => {
  const url = 'https://esm.sh/react@19.1.0'
  const data = (pick) => ({ headline: '머리', picks: [pick] })
  expect(run(data({ tool: { url } }))).toBe('ok')
  expect(run(data({ tool: { url }, use: { ko: '메일 someone@example.com 로' } }))).toContain('메일 주소')
  expect(run(data({ use: { ko: url } }))).toContain('메일 주소')
  expect(run(data({ tool: { url: 'someone@example.com' } }))).toContain('메일 주소')
  expect(run(data({ tool: { url: 'https://github.com/a/Fettle' } }))).toContain('금지어')
})
