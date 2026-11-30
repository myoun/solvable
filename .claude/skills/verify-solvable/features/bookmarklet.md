# Bookmarklet capture

The owner saves a `javascript:` bookmark from Settings and taps it on a BOJ or DOJ problem page in any browser, including mobile. The bookmark injects Solvable's script, which reads the loaded DOM, opens `/capture`, and hands the capture over with a postMessage handshake; Solvable saves it with the owner's session.

## Sub-features

- `bookmarklet-install` copies the `javascript:` URL or drags the link to a desktop bookmarks bar from Settings.
- `bookmarklet-guard` runs only on supported problem pages, never fetches judge pages, and repeat runs reuse one runner without stacking listeners.
- `bookmarklet-handshake` opens `/capture`, waits for its ready message, and answers with the capture; the page accepts only the exact judge origins whose judge matches the capture's `sourceUrl`.
- `bookmarklet-save` stores through `POST /api/captures` with the session cookie, then shows the result and a problem-page link for BOJ (DOJ shows the saved state only).
- `bookmarklet-login` returns a signed-out capture window to `/capture` after login so the capture finishes.

## How to get to it (user POV)

1. Open **설정** and find **북마클릿**. Choose **복사** and save the copied address as a bookmark named **Solvable 캡처**, or drag the **Solvable 캡처** link to the bookmarks bar.
2. Open a BOJ or DOJ problem page and run the bookmark (Android Chrome: type its name in the address bar; iOS Safari: edit a saved bookmark's address).
3. A Solvable tab opens, saves the capture, and shows **저장됨** with **문제 페이지 열기** for BOJ.
4. If signed out, the tab shows the login screen first; signing in returns it to the capture, which then saves.

## Driving it with verify-solvable

Run this command from the repository root:

```sh
node tools/verify/bookmarklet-flow.mjs --id bookmarklet-proof
```

The script launches an isolated run, creates the owner through the UI, and opens authored fixtures from `packages/capture/test/fixtures/` at the real judge origins using browser request interception. It checks the Settings copy button (clipboard content, stable button bounds, draggable link), the BOJ handshake and session save with a problem-page link, that no judge page is fetched, repeat runs (one window, one row, no stacked script tags), DOJ slug capture without a problem link, the unsupported-page toast, the signed-out login return path, the detached `/capture` state, and a dark 375px Settings layout. Evidence lands in `.verify/evidence/<run>/`.

For manual checks: `V launch --id <run>`, finish setup and the solved.ac fixture, then `V browser goto settings --id <run>` and use **복사** or the drag link. `V browser goto capture --id <run>` opened directly shows **캡처 없음**. Read saved rows with `V db "select judge, problem_key from problem_statements" --id <run>`.

## Gotchas

- The script is served at `<webOrigin>/api/bookmarklet.js`, bundled from `packages/capture` at API startup. Restart the API after changing the package; `bun --watch` does not see the bundled entry.
- The bookmark address bakes in the Solvable origin shown in Settings. A bookmark made against one origin will not capture to another.
- Neither judge sends CSP or COOP; if that changes, injection or the opener handshake breaks and this recipe's assumptions must be rechecked.
- Popup blockers can stop `window.open` outside a user gesture; the script notifies instead of failing silently. Headless Chrome allows it.
- Chrome blocks loopback subresources from public-origin pages (Local Network Access). Verification launches Chrome with that check disabled because fixtures pose as public judges while Solvable runs on localhost; production Solvable is public, so the check never applies there.
- A capture window that must pass onboarding (no solved.ac link) loses the return path; the owner taps the bookmark again after onboarding.
