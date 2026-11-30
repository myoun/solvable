# Captured problem statements

The connected extension reads a BOJ or DOJ problem page the owner opens, stores its statement and samples in Solvable, and updates the open problem screen. Saved statements remain available after the judge tab closes.

## Sub-features

- `capture-dom` reads supported judge pages without fetching other judge pages.
- `capture-identity` keeps BOJ and DOJ IDs separate and maps DOJ slug pages to the native numeric ID.
- `capture-storage` stores one owner-scoped snapshot per judge problem and sanitizes HTML on the server.
- `capture-display` renders sections, limits, TeX, tables, images, and exact sample input and output.
- `capture-update` refreshes the current statement after capture, including DOM changes on a judge page.
- `capture-retry` retains a snapshot when Solvable is unavailable and retries on browser activity or status checks.

## How to get to it (user POV)

1. Build and install the extension, then [connect it to Solvable](./extension.md).
2. Open a Solvable problem and choose **옆 창에서 본문 열기**, or open its BOJ or DOJ page directly.
3. Return to Solvable. The captured statement replaces the link prompt.
4. Choose a sample's copy button to copy its exact input or output.
5. Reopen **원문 열기** when you want the extension to capture a changed statement.

## Driving it with verify-solvable

Run this command from the repository root:

```sh
node tools/verify/capture-flow.mjs --id capture-proof
```

The script launches an isolated extension run, creates the owner through the UI, pairs the extension, and opens authored judge fixtures at the real judge origins using browser request interception. It also substitutes problem metadata so the test does not depend on solved.ac availability. The parser, extension messaging, upload API, SQLite storage, and web rendering are real.

The script checks BOJ capture, DOJ slug-to-number capture, live updates without reload, HTML sanitization, exact sample whitespace, KaTeX output, sample copying, stable copy-button bounds, saved reloads after closing judge tabs, a simulated upload outage and recovery, and a dark 375px layout without horizontal document overflow. It cleans up its processes and retains `capture-flow.json` and screenshots in `.verify/evidence/<run>/`.

For a live-site check, launch with `V launch --id <run> --extension`, finish setup and pairing, and open a real supported judge problem in that run's Chrome. Read saved rows with `V db "select judge, problem_key, captured_at from problem_statements" --id <run>`. Compare the saved sample strings and limits with the open page. Keep live-site evidence separate from fixture evidence.

## Gotchas

- Fixtures prove the complete transport and rendering flow. They do not prove that a judge's current HTML still matches the parser. Check live DOM separately after parser changes.
- Judge host access is declared in the extension manifest. Self-hosted Solvable access is granted during connection.
- Judge iframes are no longer used. A page is captured from its top-level tab.
- Retry snapshots belong to the original Solvable origin and connection. Disconnecting or changing the destination must not send them to a new connection.
- The `…` badge means an upload is waiting. `!` means a capture was rejected or the connection is no longer accepted.
- Headless Chrome cannot verify the actual toolbar popup or permission prompt. See the connection recipe for those limits.
- Browser frame-based waits can pause in hidden tabs. Use fixed polling when asserting an update while the judge tab is active.
