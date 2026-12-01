# Workspace

The owner opens problems as tabs and solves them beside the captured statement: code in a Python editor, samples and their own tests run in the browser with the problem's time limit, and a memo. Each problem's code, memo and tests save to the server shortly after typing stops, stay on the device while offline, and ask which copy to keep when another device saved first.

## Sub-features

- `workspace-open` opens a problem from **풀기** on the problem page, as a tab; a bare `/workspace` reopens the last tab.
- `workspace-run` runs captured samples and owner-written tests with Pyodide in a Web Worker and shows 맞음, 틀림, 런타임 에러 or 시간 초과 with the time.
- `workspace-console` runs the code once on input typed in the 실행 panel, from its **실행** button or Ctrl/Cmd+Enter in the editor, and shows the output, the error trace, or 시간 초과.
- `workspace-save` autosaves code, memo and tests to `workspace_sessions` and shows 저장 대기, 저장 중, 저장됨, or 오프라인 · 이 기기에 보관 중.
- `workspace-conflict` shows a bar when another device saved first, with 저장된 내용 불러오기 and 이 기기 내용으로 덮어쓰기.
- `workspace-layout` docks 문제, 코드, 테스트, 실행, 메모 panels on desktop and remembers the layout; phones show the same panels as tabs.

## How to get to it (user POV)

1. Open a problem from 탐색 and choose **풀기** in the title bar.
2. Type code, then choose **모두 실행** in the 테스트 panel.
3. Choose **테스트 추가** to write an extra test case.
4. Open more problems the same way; switch with the tabs above the panels.

## Driving it with verify-solvable

Launch with `V launch --id <run>`, create the owner through [Password setup](./setup-password.md), and run `V fixture solvedac-link --id <run>`.

1. Seed a captured statement the way the bookmarklet does: from a page in the run, `POST /api/captures` with `sourceUrl` `https://www.acmicpc.net/problem/1000`, one section, `limits.time` `1 초`, and two samples. This is the one setup step that bypasses the UI, because capture needs a judge page.
2. `V browser goto problems/1000 --id <run>`, then `V browser click --role link --name "풀기" --id <run>` and `V browser expect-url "<webOrigin>/workspace?problem=1000" --id <run>`. Expect the statement text, 예제 2, and `시간 제한 1초`.
3. Click into the code editor (accessible name `코드`) and type a solution. Expect `저장됨`, then `V db "select problem_id, version from workspace_sessions" --id <run>` shows one row.
4. Wait until `Python 불러오는 중` disappears, then `V browser click --role button --name "모두 실행" --id <run>`. Expect 맞음 twice.
5. Add a test whose expected output is wrong and run again. Expect 틀림 and the program's output under it.
6. Open the 실행 tab beside 테스트 (Dockview tabs need a real pointer click), type input into its 입력 box, and choose **실행**; expect `종료` and the output. Press Ctrl+Enter in the editor; expect another run and no new line in the code. `print(1 // 0)` shows `런타임 에러` and the trace; `while True: pass` shows `시간 초과`.
7. To prove a conflict, `PUT /api/workspace/sessions/1000` with the current version from the page, then type in the editor. Expect `다른 기기에서 저장한 내용과 이 기기의 내용이 다릅니다.`; choose `이 기기 내용으로 덮어쓰기` and expect `저장됨` and the local text in the database.
8. To prove offline, block `PUT /api/workspace/sessions/*` with request interception, type, expect `오프라인 · 이 기기에 보관 중`, unblock, and expect `저장됨`.
9. Open `workspace?problem=1001`, then close it with `1001 닫기`. Reload; only 1000 stays open.
10. Capture light, dark and 375x720 screenshots.

## Gotchas

- Python loads in about 1.5 s on first use of a page; wait for the loading line to go before timing runs.
- A program past its time limit kills the worker; the next run waits about 1.5 s for a fresh interpreter.
- Problems with no captured statement have no samples; only owner-written tests run.
- The verify CLI has no editor-typing command; steps 3 to 8 need a short puppeteer script against the run's DevTools port, like the flow scripts in `tools/verify`.
