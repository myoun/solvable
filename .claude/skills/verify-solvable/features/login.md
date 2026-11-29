# Login

When the owner opens Solvable without a session, for example on a new device, they sign in with the password only. A wrong password shows an error under the field without moving the `로그인` button; the right one opens wherever the owner's setup left off.

## Sub-features

- `login-required` shows the login screen when an owner exists and there is no session.
- `login-wrong` reports `비밀번호가 올바르지 않습니다` and keeps the button in place.
- `login-success` starts a new session and continues to onboarding or the app.

## How to get to it (user POV)

- Open Solvable in a browser that has no Solvable session; the guard sends the visit to the screen titled `로그인`.
- Choose `로그아웃` in the Solvable menu (see [App shell](./app-shell.md)), then open Solvable again.

## Driving it with verify-solvable

Preconditions:

- A run where the owner exists. Get there through the screen: follow [Password setup](./setup-password.md) up to **Create** with password `correct horse`.

- **New device.** Prefer the real path: log out from the Solvable menu (needs the app, so `V fixture solvedac-link --id <run>` first). `V browser clear-cookies --id <run>` then `V browser goto "" --id <run>` simulates a device that never signed in. The URL ends in `/login` and `V browser expect-text "로그인" --id <run>` passes.
- **Wrong password.** Run `V browser fill --label "비밀번호" --value "wrong password" --id <run>`, record `V browser rect --role button --name "로그인" --id <run>`, then `V browser click --role button --name "로그인" --id <run>` and `V browser expect-text "비밀번호가 올바르지 않습니다" --id <run>`. Record `rect` again and save `V browser screenshot login-wrong --id <run>`. Both `top` values match.
- **Right password.** Run `V browser fill --label "비밀번호" --value "correct horse" --id <run>` and `V browser click --role button --name "로그인" --id <run>`. Without a solved.ac link the next screen is onboarding: `V browser expect-text "solved.ac 연결" --id <run>`.
- **Proof.** Run `V db "select count(*) as sessions from sessions" --id <run>`. It is one more than before the login (the cleared cookie's session row stays until it expires).

## Gotchas

- `clear-cookies` removes the cookie only; the old session row remains in `sessions`. Count rows before and after instead of expecting `1`.
- The server error appears only after the request returns. Wait with `expect-text`, not a fixed sleep.
- Login is password-only. The hidden `username` input exists for password managers and is not a field to fill.
