# Problem

Choosing a result in 탐색 opens the problem's page: tier and number, title (and original title when it differs), the owner's solve status, a button to open it on each judge that hosts it, and facts (solver and contributor counts, standard or unrated, tags hidden until asked, contest sources). The statement itself is not shown yet.

## Sub-features

- `problem-open` opens `/problems/<id>` from an explore result row.
- `problem-facts` shows the solved.ac metadata and the owner's status.
- `problem-links` opens the problem on its judge in a new tab.
- `problem-tags` keeps tags hidden behind `N개 보기`, sharing the explore 태그 보기 preference.
- `problem-back` returns to the last explore search through `탐색 /` in the title bar.
- `problem-missing` shows `찾을 수 없음` for a malformed id, and solved.ac's not-found for an unknown one.

## How to get to it (user POV)

- Choose a result row in 탐색.
- Open `/problems/<id>` directly.

## Driving it with verify-solvable

Preconditions:

- Owner created through [Password setup](./setup-password.md), then `V fixture solvedac-link --id <run>`.

- **Unlinked state.** Run `V browser goto problems/1000 --id <run>`. The fixture token is rejected, so expect `solved.ac 연결이 끊겼습니다` and a `다시 연결` button that lands on `/onboarding`.
- **Back.** With a last search stored (see [Explore](./explore.md)), the `탐색` link in the title bar opens `/explore?q=…`.
- **Missing.** Re-run the fixture, then `V browser goto problems/abc --id <run>` and `V browser goto nowhere --id <run>`; both show `이 주소에 해당하는 페이지가 없습니다` inside the app shell.

## Gotchas

- `problem-facts`, `problem-links`, and `problem-tags` need a real solved.ac token; a run only reaches the unlinked state. Ask the developer to check them on their own instance (for example `/problems/1520`, which has a contest source).
- Opening the page with the fixture token deletes the fixture link, like a search does.
- The sidebar also has a `탐색` link; both lead to the last search, so either proves `problem-back`.
