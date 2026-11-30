---
name: verify-solvable
description: Launch an isolated Solvable instance (Hono API + Vite web + headless Chrome), drive its web UI the way a user would, and capture proof (screenshots, accessibility trees, element positions, read-only DB queries). Use it to prove any change to Solvable's screens, routing guard, auth, or solved.ac linking before calling the work done.
---

# Verify Solvable

Solvable's user surface is the web app (Vite, React) that proxies `/api` to a Hono API backed by SQLite. Every command below runs from the repository root through one helper, `node tools/verify/cli.mjs`. It starts its own API, Vite, and headless Chrome on free ports with a fresh database, so it never touches the developer's own `pnpm dev` (ports 3000 and 5173). Never drive those ports; their database is the developer's.

The user-facing features and how to drive each one live in [features/README.md](features/README.md). Read the index, then follow the matching feature file.

## Launch

```sh
node tools/verify/cli.mjs launch --id <run>
```

For extension connections, add `--extension`. The launcher builds and loads an unpacked extension, grants the isolated Solvable origin, and returns its verified `extensionId`. Follow [Browser extension connection](features/extension.md) for the pairing recipe and manual permission-prompt checks.

- Pick a short, unique `<run>` per task (for example `setup-copy`). Concurrent agents must use different ids.
- Prints one JSON line: `{"ready":true,"webOrigin":"http://localhost:<port>","evidenceDir":...,"envPlaceholders":[...]}`.
- Ready means usable, not just listening. Launch waits for API health, then for `GET <webOrigin>/api/session` to answer `401 {"setupRequired":true}` through the Vite proxy (migrations applied, empty database), then for Chrome's DevTools endpoint. It returns in about two seconds.
- The run's API talks to solved.ac through `tools/verify/relay.mjs` (`SOLVEDAC_API_ORIGIN`), which drops `fixture-` tokens so solved.ac answers with real public data. Search results and problem pages therefore show real problems; solve status stays empty, as it does for every app today. Launch with `--fake-status` to have the relay fill `userStatus` in search results by problem id (multiples of 3 solved, `id % 7 == 1` 틀림, `id % 11 == 2` 부분 정답; on page 1 of ID order: 1002 solved, 1003 partial, 1009 tried).
- Secrets come from the repository-root `.env`. Any of `SOLVABLE_SECRET`, `SOLVEDAC_CLIENT_ID`, `SOLVEDAC_CLIENT_SECRET` missing there is filled with a placeholder and listed in `envPlaceholders`. Everything works with placeholders except reaching solved.ac (see the solved.ac feature).
- `SOLVEDAC_REDIRECT_URI` is set to this run's own callback, which solved.ac does not have registered. A real consent cannot complete in a verification run.
- On failure it prints the log directory. Read `api.log`, `web.log`, `chrome.log` there, then run cleanup.

## Doctor

```sh
node tools/verify/cli.mjs doctor --id <run>
```

Read-only. Run it first whenever anything looks off. It checks that each recorded process is alive, that each port is held by this run's process (not someone else's server), that the web origin proxies `/api` to this run's API, and that the database file exists. Exit code `0` means the instance is worth driving. A `FAIL solved.ac credentials are real` line only means placeholders are in use.

## Drive

Each command reconnects to the same Chrome tab, so state (page, cookies, typed values) carries across commands. Results print as one JSON line; failures print `error: <reason>` and exit `1`.

| Command                                                                                      | Does                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `browser goto <path> [--width W --height H]`                                                 | Opens `<webOrigin>/<path>`. Write app paths **without** a leading slash (`""` for the root, `setup`, `onboarding?solvedac=denied`). Width and height persist for the rest of the run (default 1280x800).                                                                                                |
| `browser fill --label "<label>"` or `--role <role> --name "<name>"`, plus `--value "<text>"` | Finds the input by its visible `<label>` text, or by accessible role and name (the explore query box is `--role combobox --name "검색어"`), selects all, deletes, types. Empty `--value` clears.                                                                                                        |
| `browser click --role <role> --name "<name>"`                                                | Clicks by accessible role and name, for example `--role button --name "다음"`.                                                                                                                                                                                                                          |
| `browser select --label "<label>" --value <value>`                                           | Chooses an option of a native `<select>` labelled `<label>`. Styled selects (Base UI) are comboboxes instead: click `--role combobox`, then `--role option`.                                                                                                                                            |
| `browser hover --role <role> --name "<name>"`                                                | Moves the mouse over an element, for controls that only show on hover (the saved search `⋯` buttons).                                                                                                                                                                                                   |
| `browser press <Key>`                                                                        | Presses a key, for example `Enter`.                                                                                                                                                                                                                                                                     |
| `browser expect-text "<text>" [--timeout ms]`                                                | Waits until the text is visible on the page; exit `1` if it never appears (default 5000 ms).                                                                                                                                                                                                            |
| `browser expect-url "<prefix>" [--timeout ms]`                                               | Waits until the tab URL starts with the prefix, then prints the URL and its query. Use it after a click that navigates, since `click` returns after 150 ms.                                                                                                                                             |
| `browser rect --role <role> --name "<name>"` or `--label "<label>"`                          | Prints the element's `top`, `left`, `width`, `height`. Use it to prove layout stability.                                                                                                                                                                                                                |
| `browser theme <light\|dark\|system>`                                                        | Sets the stored theme and reloads.                                                                                                                                                                                                                                                                      |
| `browser clear-cookies`                                                                      | Drops the session cookie, as if the owner opened Solvable on a new device.                                                                                                                                                                                                                              |
| `browser screenshot <name>`                                                                  | Saves `<evidenceDir>/<name>.png`.                                                                                                                                                                                                                                                                       |
| `browser aria <name>`                                                                        | Saves the accessibility tree to `<evidenceDir>/<name>.aria.json`.                                                                                                                                                                                                                                       |
| `db "<SELECT or PRAGMA>"`                                                                    | Read-only query against this run's database; prints rows as JSON.                                                                                                                                                                                                                                       |
| `fixture solvedac-link [--revoked]`                                                          | Writes a placeholder solved.ac link for the owner so the guard opens the app. Plain fixtures read real public solved.ac data through the run's relay; `--revoked` keeps a token solved.ac rejects, for the unlinked path. The only state the CLI writes directly, because real consent is out of reach. |

Prefer labels and accessible names over CSS selectors. Password inputs have no ARIA role, which is why `fill` and `rect` take `--label`.

Extension runs accept `--target popup` on browser commands to drive the extension's popup HTML in a tab. `browser extension-state --target popup` reads its stored connection without printing the token. Each command activates its selected tab before interacting.

## Evidence

Everything lands in `.verify/evidence/<run>/` (gitignored). It survives cleanup, which also copies the three service logs there.

Proof standards:

- Drive the real user path: the screen, its labels and buttons. Do not call the API directly to set up state a user would create through the UI.
- Capture the action and the resulting state, not only the final screen: screenshot before and after, and `expect-text` the state change.
- Prove side effects with `db` (rows created or removed), not only what the page shows.
- A layout claim (nothing moves, nothing overflows) needs `rect` numbers from each state, plus a screenshot.
- Check both themes and a narrow viewport (`--width 375 --height 720`) for anything visual.
- When a journey cannot be completed (for example real solved.ac consent), report it as not verified with the reason. Never report a different path as proof of it.

## Cleanup

```sh
node tools/verify/cli.mjs cleanup --id <run>
```

Kills exactly the process trees this run started (by recorded PID, never by name), copies logs into the evidence directory, deletes `.verify/runs/<run>/` (database, Chrome profile, Vite cache), and confirms the three ports are free. Exit `1` means something survived; read the JSON and finish the job by PID. Run cleanup after every run, including failed ones. Evidence is never deleted.

## Gotchas

- Git Bash rewrites arguments that start with `/` into Windows paths (`/` becomes `C:/Program Files/Git/`). `goto` rejects such paths with a clear error; write `setup`, not `/setup`.
- Do not `cd` into `.verify/runs/<run>/` in a persistent shell: Windows then refuses to delete it and cleanup fails with `EBUSY`. Read logs by path instead.
- Vite refuses a second dev server for the same project unless it uses another cache directory. Launch points the run's Vite at `.verify/runs/<run>/vite-cache` through `SOLVABLE_VITE_CACHE_DIR`; do not pass `--bypass-lock`.
- Services are spawned detached so they outlive the `launch` command; that is why cleanup must run.
- Sizes at or above 500px change the real Chrome window, which persists between commands. Narrower sizes (the 375px phone) fall back to viewport emulation, which resets when each command disconnects: the page snaps wide for a moment and anything focused loses focus. Do multi-step keyboard work at desktop width.
- A search request outlives the `press Enter` that started it. Wait for its visible result before changing the database (for example re-running a fixture), or the request finishes afterwards and undoes your change.
- The verification Vite also runs the TanStack Router plugin, which regenerates `apps/web/src/routeTree.gen.ts`. The output is deterministic, but expect the file to be touched.

## Helpers

- `tools/verify/cli.mjs`: the only helper. `node tools/verify/cli.mjs` with no arguments prints usage. It needs Node 22.12+ (it uses `node:sqlite`), Bun, and Chrome or Edge (override with `SOLVABLE_VERIFY_CHROME=<path>`). `puppeteer-core` is pinned in `tools/verify/package.json`; `pnpm install` provides it.
