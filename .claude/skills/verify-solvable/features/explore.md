# Explore

탐색 searches solved.ac problems with solved.ac's own query syntax. Focusing an empty spot in the query box lists the filters and operators; picking a filter inserts its prefix and its value completion follows (tags, tiers, handles, sources). It searches only on Enter, and keeps the query, sort, and page in the URL. Results show a count, then two-line rows (title; number, tier name, solver count; the contest source on its own line), with tags hidden until 태그 보기 or the row's tag button, and numbered pages. Choosing a row opens its problem page.

## Sub-features

- `explore-guide` lists 20 filters under 문제, 사람, 수치, 속성 headings, scrolling within 320px, plus an operator footnote, wherever the cursor starts a new term. Typing narrows it, long names included (`ti` finds `*`); attribute filters insert `name:true `.
- `explore-complete` completes `#tag` (key, alias, or Korean name), `*tier`, handles after `@`, `s@`, `t@`, `solved_by:`, `tried_by:`, `source:` values, and language codes after `%` or `lang:`.
- `explore-filters` shows chips under the query box (레벨, 안 푼 문제, 채점 가능, 레이팅 반영) that read and rewrite top-level terms (`*g5..p1`, `-@me`, `solvable:true`, `rated:true`), leaving the rest of the query as typed. Chips search at once; the 레벨 popover searches once when it closes. Typing those terms lights the chips.
- `explore-display` is the `정렬: <기준> ↑/↓` button at the right: a menu of sort order (ID, 레벨, 푼 사람 수, 평균 시도), direction, and 모든 태그 표시. Its accessible name is `정렬: <기준> <오름차순|내림차순>`.
- `explore-search` runs the query on Enter and writes `q`, `sort`, `direction`, `page` to the URL.
- `explore-diagnostics` lists solved.ac's syntax errors and warnings in Korean under the controls.
- `explore-last` reopens the last search when 탐색 is chosen in the sidebar or tab bar; typing `/explore` opens it empty.
- `explore-save` saves the current search under a name from the `저장` button; a saved search shows its name there instead.
- `explore-saved` lists saved searches under 탐색 in the sidebar and on the empty explore page; each opens its search, and the sidebar `⋯` menu renames (Enter saves, Escape cancels) or deletes it. Saved searches live in the server-side setting `explore.savedSearches`.
- `explore-unlinked` explains a revoked solved.ac grant, forgets the link, and offers `다시 연결`.
- `explore-results` lists 50 problems a page as two-line rows with a total count and numbered pages; each row's tag button reveals only its tags. Try `explore?q=*g+%23dfs&sort=solved&direction=desc&page=1` (374 problems, sources on some rows).

## How to get to it (user POV)

- Choose `탐색` in the sidebar or tab bar.
- Open a shared or bookmarked `/explore?q=…` address.

## Driving it with verify-solvable

Preconditions:

- Owner created through [Password setup](./setup-password.md), then `V fixture solvedac-link --id <run>`.
- The query box has no `<label>`; drive it with `--role combobox --name "검색어"`.

- **Guide.** Run `V browser goto explore --id <run>`, `V browser click --role combobox --name "검색어" --id <run>`, then `V browser expect-text "알고리즘 태그" --id <run>` and `V browser expect-text "묶기" --id <run>`.
- **Pick a filter.** Run `V browser press Tab --id <run>` (inserts `#`), type `KeyD` `KeyP` with `press`, and expect `다이나믹 프로그래밍`.
- **Enter at a new term searches.** Fill `*g ` (trailing space); the filter list shows; `V browser press Enter --id <run>` searches `q=*g`. With `ArrowDown` first, Enter inserts the highlighted filter instead.
- **Tag completion.** Run `V browser fill --role combobox --name "검색어" --value "#다이" --id <run>` and `V browser expect-text "다이나믹 프로그래밍" --timeout 8000 --id <run>`. Screenshot the open list.
- **Complete with Enter.** Fill `#greed`, wait for `그리디`, then `V browser press Enter --id <run>`. The URL stays `/explore` (Enter picked the completion).
- **Search with Enter.** Fill `#dp`, wait for `다이나믹 프로그래밍`, then `V browser press Enter --id <run>`. The printed URL has `q=%23dp&sort=id&direction=asc&page=1`.
- **Other completions.** `*g` shows `골드 전체`; `@myoun` shows `myoun`; `source:dan` shows `단국대학교`. These hit solved.ac's public API with the app's credentials.
- **Unlinked.** Run `V fixture solvedac-link --revoked --id <run>` first; then a search is rejected. Expect `solved.ac 연결이 끊겼습니다`, then `V db "select count(*) as links from solvedac_links" --id <run>` is `0`. `V browser click --role button --name "다시 연결" --id <run>` lands on `/onboarding`.
- **Save.** After a search, wait for its result, re-run the fixture, then `V browser click --role button --name "저장" --id <run>`, `V browser fill --label "이름" --value "골드 DP" --id <run>`, `V browser press Enter --id <run>`. `V db "select version, value from user_settings" --id <run>` shows version 1 with the search.
- **Rename and delete.** `V browser hover --role link --name "골드 DP" --id <run>`, click `골드 DP 메뉴`, choose `이름 바꾸기`, fill the textbox `골드 DP 이름`, press Enter; the version goes up and the name changes. Escape instead leaves it unchanged. `삭제` empties the list.
- **Filter chips.** On `explore?q=%23dfs`, `V browser click --role button --name "채점 가능" --id <run>` adds `solvable%3Atrue` to the URL. Open `레벨`, click `--role combobox --name "최소 레벨"` then `--role option --name "골드 5"`, and `최대 레벨` then `플래티넘 1` (the URL does not change yet), then `V browser press Escape --id <run>`: the URL gets `*g5..p1`, and `relay.log` shows one more `/api/v4/problems?` request.
- **Proof.** Screenshot the filter list, a value completion list, and the unlinked state; add a 375x720 screenshot.

## Gotchas

- Results and diagnostics are real solved.ac data through the relay; only solve status is missing unless the run was launched with `--fake-status`.
- **Status bars.** Launch with `--fake-status`. On `explore?q=&sort=id&direction=asc&page=1`, rows 1002 (해결), 1003 (부분 정답) and 1009 (틀림) carry a 3px bar on the left edge in success, warning and danger colors; unsolved rows have none. Each status row's title link has the status as its tooltip and ends its accessible name with `, <상태>`.
- Only a `--revoked` fixture is deleted by a search; re-run the plain fixture afterwards.
- The tag list loads on first use. Wait for a completion with `expect-text` before pressing Enter, or Enter may pick a completion that appeared late.
- Tag, tier, handle, and source completions need the network; the first two then work from cache.
