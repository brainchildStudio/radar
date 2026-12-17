// 공개 다이제스트 누수 검사. 사용: node scripts/public-guard.mjs data/digest-public/<날짜>.json
// 금지어 목록은 레포 밖 ~/.config/radar/deny.txt (한 줄에 하나). 걸리면 줄과 이유를 찍고 exit 1.
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("사용: node scripts/public-guard.mjs <json>");
  process.exit(2);
}
const raw = readFileSync(file, "utf8");
JSON.parse(raw);

const denyPath = join(homedir(), ".config/radar/deny.txt");
if (!existsSync(denyPath)) {
  console.error(`금지어 목록이 없어요: ${denyPath}`);
  process.exit(2);
}
const words = readFileSync(denyPath, "utf8").split("\n").map((w) => w.trim()).filter(Boolean);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rules = [
  ...words.map((w) => ({ why: `금지어 ${w}`, re: new RegExp(`(?<![\\p{Script=Latin}\\p{N}_])${escape(w)}(?![\\p{Script=Latin}\\p{N}_])`, "iu") })),
  { why: "파일 경로", re: /\/Users\/|~\/Works|[A-Z]:\\Users\\/ },
  { why: "메일 주소", re: /[\w.+-]+@[\w-]+\.[\w.]+/ },
  { why: "1인칭 맥락", re: /내 프로젝트|우리 앱|우리 팀|our app|my project/i },
  { why: "긴 줄표", re: /\u2014/ },
];

// source 의 원제·채널은 남이 쓴 공개 글이라 검사에서 뺀다
const data = JSON.parse(raw);
for (const p of data.picks ?? []) delete p.source;
const lines = JSON.stringify(data, null, 1).split("\n");
const hits = [];
lines.forEach((line, i) => {
  for (const r of rules) if (r.re.test(line)) hits.push(`${i + 1}: ${r.why}: ${line.trim().slice(0, 120)}`);
});
if (hits.length) {
  console.log(hits.join("\n"));
  process.exit(1);
}
console.log("ok");
