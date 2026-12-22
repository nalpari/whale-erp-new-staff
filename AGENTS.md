<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## okf/

`okf/`는 이 저장소의 OKF v0.2 지식 번들이다. 코드를 수정했을 때, 그 파일이 어떤
concept의 `sources[].resource`에 들어 있으면 해당 concept 본문을 고치고
`generated.at`을 갱신한 뒤 `okf/log.md`에 한 줄 남긴다. 해당 없으면 건드리지 않는다.

## 네이밍

@okf/conventions/naming.md

## 문구

사람 · AI(Claude · Codex · Gemini · 서브 에이전트) 모두 문장을 만들 때 지킨다. 사용자가 보는 글 — 서비스 화면 · 오류 · 알림 문구, 데모 · 목업, 문서, PR 본문 — 에 적용한다. 코드 주석은 해당 없음.

| 쓰지 않는다 | 대신 쓴다 |
|---|---|
| 고르다 · 고르세요 · 고릅니다 · 골라 · 골라 주세요 · 고른 · 고르면 · 고르기 | 선택하다 · 선택하세요 · 선택한 · 선택하면 |
| 두다 · 둔다 · 둡니다 · 두세요 · 둔 · 둬 | 유지됩니다 · 설정합니다 · 표시합니다 · 넣습니다(뜻에 맞게) |
| 남다 · 남는다 · 남습니다 · 남으며 · 남아 | 저장됩니다 · 기록됩니다 |
| 빠집니다 · 빠진 · 빠뜨린(기록) | 제외됩니다 · 누락된 |
| 지웁니다 | 삭제됩니다 · 해제됩니다 |
| 적어요 · 적습니다 | 입력합니다 |
| 담는 · 담습니다 | 포함하는 · 포함합니다 |
| 짜기 · 찍은 · 고쳐요 · 섭니다 · 가요(알림) | 등록 · 기록한 · 수정 · 보정 · 발송됩니다 |
| 하나도 없는 · 바뀌지 않습니다 | 없는 · 변경되지 않습니다 |

- 문서의 서술체(「~둔다 · ~남는다」)도 같다. 「유지한다 · 저장한다 · 기록한다」처럼 쓴다.
- 순우리말로 풀어 쓴 말 대신 업무 화면 표준어(입력 · 설정 · 선택 · 등록 · 기록 · 보정 · 발송 · 저장)를 쓴다.
- 문장마다 주어와 동사를 분명히 쓰고, 같은 안내 박스 안 다른 줄과 끝맺음(「~합니다」)을 맞춘다.
- 문구를 하나 고치면 같은 모양의 형제 문구(데모 · 목업 · okf 문서)도 함께 맞춘다.
- **PR 에서 반드시 확인한다.** PR 을 올리면 「PR 규칙 검사」(`.github/workflows/pr-rules.yml`)의 「문구 규칙」이 이 PR 이 새로 넣은 줄을 검사하고, 표의 말이 있으면 실패한다. 실패한 줄과 대신 쓸 말은 PR 「Files changed」의 그 줄과 검사 요약에 표시된다. 자동 리뷰(pr-agent)도 같은 기준으로 짚는다.
- 올리기 전에 `node .github/scripts/wording-check.mjs` 로 미리 확인한다(`origin/main` 과 비교).
- 검사는 표의 말 가운데 다른 뜻과 글자가 겹치지 않는 것만 잡는다. 「둔 · 둬 · 찍은 · 가요(알림)」는 검사하지 않으니 리뷰에서 확인한다.
- 옛 문구를 그대로 인용해야 하는 줄만 줄 끝(주석도 된다)에 `wording-check-ignore` 를 붙인다. 리뷰에서 이유를 확인한다.
- 표를 고치면 검사 목록(`.github/scripts/wording-check.mjs` 의 `RULES`)과 다른 whale-erp 저장소(front · staff · api · pickup · pickup-app)도 함께 고친다.

## 디자인

직원 근무 앱 화면 코드(`src/`)는 아래 디자인 시스템을 따른다. Figma 「직원앱_공유 · 디자인 스타일 가이드」(node 2001:68)에서 옮긴 것이다.

@DESIGN.md

- 화면을 만들 때는 `src/components/common/`의 공통 컴포넌트를 먼저 쓰고, 화면은 `StaffRoot` 로 감싼다. 없는 컴포넌트를 새로 만들 때도 DESIGN.md의 토큰과 크기 체계를 따른다.
- 색은 `globals.css`의 `--color-staff-*` 토큰에서, 스타일 조각은 `src/components/common/theme.ts`에서 가져온다.
- 견본은 `/design` 에서 본다.

## 워크트리

워크트리는 저장소 안이 아니라 플랫폼별 루트 아래에 만든다.

| 플랫폼 | 루트 |
|---|---|
| Windows | `C:\workspace\.whale-erp-worktrees\<프로젝트>\` |
| macOS / Linux | `~/.whale-erp-worktrees/<프로젝트>/` |

`<프로젝트>` 는 저장소 디렉터리 이름이다 (이 저장소는 `whale-erp-staff`). 세 저장소가
같은 루트를 쓰므로 한 단계 나눠 이름이 섞이지 않게 한다.

워크트리 이름은 세계 관광 명소 이름(소문자, 영문)으로, 그 워크트리에서 만드는
브랜치 이름은 포켓몬 이름(소문자, 영문)으로 짓는다. `git worktree list` 와
`git branch` 로 이미 쓰는 이름을 각각 피한다. 특별한 주문이 없으면 항상 `main` 을
기준으로 분기한다 (현재 체크아웃된 브랜치가 아니라).

```bash
git worktree add ~/.whale-erp-worktrees/whale-erp-staff/machupicchu -b pikachu main
cp .env* ~/.whale-erp-worktrees/whale-erp-staff/machupicchu/ 2>/dev/null
# Windows: copy .env* <루트>\whale-erp-staff\machupicchu\
```

`.env`, `.env.develop`, `.env.production` 등은 git 이 관리하지 않아 새 워크트리에
따라오지 않는다. 서버를 띄우려면 워크트리를 만든 직후 메인 체크아웃에서 복사한다.
