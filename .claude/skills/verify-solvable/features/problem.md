# Problem

Choosing a result in 탐색 opens the problem's page: the title, a properties panel (tier, status, solvers, difficulty contributors, tags hidden until asked, contest sources, kind, and every judge link), and a statement area. A DOJ problem shows its DOJ page in an iframe; a BOJ-only problem offers `옆 창에서 본문 열기`, since BOJ forbids framing and scraping. When the problem came from the last search, the title bar shows its position and previous/next links.

## Sub-features

- `problem-open` opens `/problems/<id>` from an explore result row.
- `problem-facts` shows the solved.ac metadata and the owner's status.
- `problem-links` lists every judge hosting the problem, each opening in a new tab.
- `problem-statement` embeds the DOJ page when there is one (`/problems/30328` = DOJ 1409), otherwise offers a side window for BOJ (`/problems/1520`).
- `problem-neighbours` shows `N / 50` and 이전 문제 / 다음 문제 links when the problem is on the last search's cached page; it never fetches.
- `problem-tags` keeps tags hidden behind `N개 보기`, sharing the explore 태그 보기 preference.
- `problem-back` returns to the last explore search through `탐색 /` in the title bar.
- `problem-missing` shows `찾을 수 없음` for a malformed id, and solved.ac's not-found for an unknown one.

## How to get to it (user POV)

- Choose a result row in 탐색.
- Open `/problems/<id>` directly.

## Driving it with verify-solvable

Preconditions:

- Owner created through [Password setup](./setup-password.md), then `V fixture solvedac-link --id <run>`.

- **Facts.** Run `V browser goto problems/1520 --id <run>` and expect `지역본선 2006 고등부` and a `Baekjoon Online Judge에서 열기` link.
- **Unlinked state.** Run `V fixture solvedac-link --revoked --id <run>`, then `V browser goto problems/1000 --id <run>`. Expect `solved.ac 연결이 끊겼습니다` and a `다시 연결` button that lands on `/onboarding`.
- **Statement.** `V browser goto problems/30328 --id <run>` shows an iframe titled `Java Warriors (DOJ)`; `problems/1520` shows `옆 창에서 본문 열기`.
- **Neighbours.** From `explore?q=*g+%23dfs&sort=solved&direction=desc&page=1`, click `내리막 길` (`/problems/1520`), then `--role link --name "다음 문제"` goes to `/problems/2573` and `이전 문제` back. The position text is split into nodes (`6`, `/`, `50`), so read it with `aria`, not `expect-text "/ 50"`.
- **Back.** With a last search stored (see [Explore](./explore.md)), the `탐색` link in the title bar opens `/explore?q=…`.
- **Missing.** Re-run the fixture, then `V browser goto problems/abc --id <run>` and `V browser goto nowhere --id <run>`; both show `이 주소에 해당하는 페이지가 없습니다` inside the app shell.

## Gotchas

- Facts come from real solved.ac data through the relay; solve status stays empty in runs.
- Only a `--revoked` fixture is deleted by opening the page.
- The sidebar also has a `탐색` link; both lead to the last search, so either proves `problem-back`.
