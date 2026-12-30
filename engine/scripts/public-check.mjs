// 고른 결과를 규칙(sources.json 의 rules)에 맞춰 본다.
// 사용: node scripts/public-check.mjs data/digest-public/<날짜>.json [--fix]
// --fix 는 어긋난 글을 빼고 수집물에 없는 도구 주소를 지워 다시 쓴다(발행 때). 없이 돌리면 알려만 주고 exit 1.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDigest, readContext, shapeProblems } from '../lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error('사용: node scripts/public-check.mjs <json> [--fix]');
  process.exit(2);
}
const { rules } = JSON.parse(readFileSync(join(ROOT, 'sources.json'), 'utf8'));
const digest = JSON.parse(readFileSync(file, 'utf8'));
// 칸이 빠진 글은 --fix 로도 고칠 수 없어 여기서 멈춘다
const broken = shapeProblems(digest);
if (broken.length) {
  console.log(['공개 다이제스트에 빠지거나 모양이 다른 칸이 있어요', ...broken].join('\n'));
  process.exit(1);
}
const inboxPath = join(ROOT, 'data', 'inbox', `${digest.date}.json`);
const items = existsSync(inboxPath) ? (JSON.parse(readFileSync(inboxPath, 'utf8')).items ?? []) : [];
if (digest.picks.length && !items.length) {
  console.log(`고른 글이 있는데 수집 항목이 없어 원문을 맞춰 볼 수 없어요: ${inboxPath}`);
  process.exit(1);
}
const result = checkDigest(digest, { items, rules, ...readContext(ROOT, digest.date, rules) });

if (!result.problems.length) {
  console.log('ok');
} else {
  console.log(result.problems.join('\n'));
  if (flag !== '--fix') process.exit(1);
  writeFileSync(file, `${JSON.stringify(result.digest, null, 2)}\n`);
  console.log(`고쳐 씀: ${digest.picks.length}건 중 ${result.digest.picks.length}건 남음`);
}
