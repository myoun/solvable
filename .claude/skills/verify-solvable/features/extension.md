# Browser extension connection

The owner connects a Chromium browser to Solvable from the extension popup. The popup and Settings show the connection, and either side can revoke it without copying a token.

## Sub-features

- `extension-connect` pairs the browser from the popup and lists it in Settings.
- `extension-revoke` removes the server token from Settings or the popup.
- `extension-reconnect` reconnects a browser after revocation.
- `extension-login` finishes a pending connection after the owner signs in.
- `extension-appearance` uses Solvable's colors and controls in both themes.

## How to get to it (user POV)

1. Run `pnpm --filter @solvable/extension build`.
2. Open `chrome://extensions` or `edge://extensions`, enable developer mode, and load `apps/extension/dist` as an unpacked extension.
3. Open the extension popup, enter the Solvable address, and choose **연결**.
4. Allow access to that address. Sign in to Solvable if prompted.
5. Open **설정** from the Solvable menu to see or revoke connected browsers.

## Driving it with verify-solvable

Launch with `V launch --id <run> --extension`. Create the owner through [Password setup](./setup-password.md), then run `V fixture solvedac-link --id <run>`. Use the printed `webOrigin` as `<origin>` below.

1. Run `V browser goto settings --id <run>`. Expect **연결 안 됨** and capture `settings-before`.
2. Run `V browser screenshot popup-before --target popup --id <run>`.
3. Run `V browser fill --label "Solvable 주소" --value "<origin>" --target popup --id <run>`.
4. Run `V browser click --role button --name "연결" --target popup --id <run>`.
5. Expect **연결됨** on both targets. Capture `popup-connected` and `settings-connected`.
6. Run `V browser extension-state --target popup --id <run>`. Expect `hasToken: true` and a connection ID. The helper never prints the token.
7. Run `V db "select id, label, last_used_at is not null as used from extension_tokens" --id <run>`. Expect one row with the same ID and `used: 1`.
8. Choose **연결 해제** in Settings. Expect **연결 안 됨**, `hasToken: false`, and zero database rows.
9. Choose **연결** in Settings. Expect **연결됨**, a new connection ID, and one database row.
10. Choose **연결 해제** in the popup. Expect zero rows and `hasToken: false`. Reload Settings and expect **연결 안 됨**.
11. Clear cookies and reload Settings. Connect from the popup while signed out. Expect **연결하는 중** in the popup and zero token rows. Sign in through the login form, open Settings, and expect **연결됨** with one row.
12. Capture Settings in light and dark themes and at 375x720. Check that controls remain visible and the document does not overflow horizontally.

Run `V cleanup --id <run>` after verification.

## Gotchas

- Verification grants the isolated origin in the built manifest. It proves pairing after host permission, but does not exercise Chrome's permission prompt. Verify that prompt manually with the production build.
- `--target popup` opens the real popup HTML in a tab. Headless Chrome cannot open the toolbar popup. Closing behavior and toolbar placement require a visible browser.
- Use `--target popup` on every popup command. App and popup commands keep separate targets.
- A Chromium build that supports `Extensions.loadUnpacked` is required for automated extension verification.
- Statement capture and upload retry are covered by [Captured problem statements](./capture.md).
