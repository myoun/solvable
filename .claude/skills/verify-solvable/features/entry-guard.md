# Entry guard

Every visit lands on exactly one screen decided by the install's state: the password screen until an owner exists, login without a session, the solved.ac step until a link exists, and the app otherwise. Typing another address never skips a step, and a finished step cannot be revisited.

## Sub-features

- `guard-setup` sends every address to `/setup` while no owner exists.
- `guard-login` sends every address to `/login` when an owner exists and there is no session.
- `guard-onboarding` sends every address to `/onboarding` for a signed-in owner without a link.
- `guard-app` keeps a linked owner in the app and sends `/setup`, `/login`, `/onboarding` back to `/`.

## How to get to it (user POV)

- Type any Solvable address into the browser, or reload any page.

## Driving it with verify-solvable

Preconditions:

- Fresh run. `V doctor --id <run>` exits `0`.

- **No owner.** For each of `""`, `login`, `onboarding`, `anything`, run `V browser goto "<path>" --id <run>`. Every printed `url` ends in `/setup`.
- **Signed-in owner, no link.** Complete [Password setup](./setup-password.md) through **Create**. For each of `""`, `setup`, `login`, run `V browser goto "<path>" --id <run>`. Every `url` ends in `/onboarding`.
- **No session.** Run `V browser clear-cookies --id <run>`. For each of `""`, `setup`, `onboarding`, run `V browser goto "<path>" --id <run>`. Every `url` ends in `/login`.
- **Proof.** Save `V browser screenshot guard-<state> --id <run>` once per state, and keep the printed URLs in the report.

## Gotchas

- `guard-app` needs a stored solved.ac link, which only real consent creates (see [solved.ac link](./solvedac-link.md)). Report it as not verified in a verification run.
- The guard caches the session for the tab. After `clear-cookies`, navigate with `goto` (a full load), not an in-app click, so the guard reads the new state.
- Paths are written without a leading slash; Git Bash rewrites `/login` into a Windows path.
