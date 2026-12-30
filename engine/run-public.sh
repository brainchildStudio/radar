#!/bin/zsh
# 공개판 하루치: 수집 -> 요약(haiku, 캐시) -> 공개판 고르기 -> 누수 검사 -> 사이트 발행.
# launchd 는 PATH 가 짧아서 node·claude 위치를 직접 잡는다.
set -eu
setopt pipefail

ENGINE_DIR="${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/opt/node@24/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
cd "$ENGINE_DIR"
mkdir -p data/logs data/digest-public
LOG="data/logs/$(date +%F).log"

{
  echo "== $(date '+%F %T') collect"
  node collect.mjs

  if ! command -v claude >/dev/null; then
    echo "claude 를 PATH 에서 찾지 못했습니다. 요약과 공개판은 건너뜁니다."
    exit 1
  fi

  echo "== $(date '+%F %T') summarize"
  # 요약 실패는 치명적이지 않다. 못 만든 항목은 다음 실행에서 다시 시도한다.
  node summarize.mjs || echo "summarize 실패, 있는 요약으로 진행합니다."

  echo "== $(date '+%F %T') public digest"
  # 공개판은 이 폴더의 inbox·요약만 읽는다(--add-dir 없음). 누수 검사를 통과한 날만 사이트에 올린다.
  if claude -p "/radar-digest-public" \
      --allowedTools "Read" "Glob" "Grep" "Write(/${ENGINE_DIR}/data/digest-public/**)" "Edit(/${ENGINE_DIR}/data/digest-public/**)" "Bash(date:*)" "Bash(jq:*)" "Bash(grep:*)" "Bash(ls:*)" "Bash(node scripts/public-guard.mjs:*)" "Bash(node scripts/public-check.mjs:*)" \
    && [[ -f "data/digest-public/$(date +%F).json" ]]; then
    echo "== $(date '+%F %T') public publish"
    zsh scripts/public-publish.sh || { echo "공개 사이트 올리기 실패"; exit 1; }
  else
    echo "공개 다이제스트를 만들지 못했습니다"
    exit 1
  fi
  echo "== $(date '+%F %T') done"
} 2>&1 | tee -a "$LOG"
