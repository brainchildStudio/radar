# radar

테크 레이더 공개 피드 사이트(radar.brainchild.studio). 상위 규칙은 `~/Works_jiyu/CLAUDE.md` 를 따른다.

- 확인: `pnpm test` (테스트), `pnpm build` (타입 검사와 빌드)
- 내용은 `content/<날짜>.json`. 수집·요약·고르기·발행 엔진은 `engine/`(진입점 `engine/run-public.sh`, 공개판 스킬 `engine/.claude/skills/radar-digest-public/`, 플랜 `engine/docs/public-feed-plan.md`, 사용법 `engine/README.md`). 엔진 데이터 `engine/data/` 는 git 에 올리지 않는다.
