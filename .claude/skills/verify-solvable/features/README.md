# Solvable verification map

This directory is the maintained source for verifying Solvable's user-facing behavior. Read this index before driving the app, then use the matching feature file as the recipe. Commands are relative to the repository root and abbreviated `V` = `node tools/verify/cli.mjs`; every command takes the run's `--id <run>`.

## Baseline preconditions

- Launch a fresh instance with `V launch --id <run>`. It starts with an empty, migrated database: no owner, no solved.ac link.
- `V doctor --id <run>` exits `0`.
- Never drive the developer's own instance on ports 3000 or 5173.

## Driving conventions

- Start every recipe from a fresh run unless its preconditions say otherwise. One run per recipe keeps database state predictable.
- Find inputs by visible label (`--label`) and buttons by role and name (`--role button --name`).
- Write app paths without a leading slash.
- Treat quoted labels and button names as literal Korean UI text. If a recipe's text no longer matches the screen, the screen changed: update the recipe, do not loosen it.

## Proof and skip reporting

- Screenshot before and after each user action that changes state, and `expect-text` the new state.
- Back every mutation with a read-only `V db` query.
- Layout claims need `V browser rect` numbers from each state.
- Visual changes need light and dark (`V browser theme dark`) and a 375x720 viewport.
- Record which entry point each artifact proves.
- Report an unreachable path with the attempted command and the unmet precondition. Do not report a skipped entry point as verified through another path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior, then exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify-solvable`, `Gotchas`.

## Features

- [Entry guard](./entry-guard.md) covers which screen each visit lands on: setup, login, onboarding, or the app.
- [Password setup](./setup-password.md) covers onboarding step 1: creating the owner's password with live match feedback and validation.
- [solved.ac link](./solvedac-link.md) covers onboarding step 2: starting the solved.ac OAuth flow and the result messages after it.
- [Login](./login.md) covers signing in with the owner's password on a device without a session.
- [Explore](./explore.md) covers problem search: in-box filter guide, completion, Enter-only search, diagnostics, and the revoked-grant path.
- [Problem](./problem.md) covers the problem page opened from explore: metadata, judge links, hidden tags, back link, and not-found.
- [App shell](./app-shell.md) covers the sidebar, the mobile tab bar, the Solvable menu (theme, logout), and the four top-level pages.
- [Browser extension](./extension.md) covers connecting, revoking, reconnecting, and pairing after login.
- [Captured statements](./capture.md) covers BOJ and DOJ capture, sanitized storage, live rendering, samples, and upload retry.
- [Bookmarklet capture](./bookmarklet.md) covers installing the bookmark from Settings, the judge-page handshake, session saving, and the signed-out return path.
- [Workspace](./workspace.md) covers opening problems as tabs, running samples and tests in Python, autosave, offline edits, and conflicts between devices.
