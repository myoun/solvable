# Password setup

On a fresh install the owner sets Solvable's only password. The screen confirms as they type whether the confirmation matches, refuses short or missing passwords, keeps the `다음` button in place while messages appear, and on success signs the owner in and moves to the solved.ac step.

## Sub-features

- `setup-required` shows the password screen while no owner exists.
- `setup-match` reports live whether `비밀번호 확인` matches `비밀번호`.
- `setup-validate` refuses an empty or shorter-than-8 password before contacting the server.
- `setup-stable` keeps `다음` at the same position through every message.
- `setup-create` creates the owner, starts a session, and opens onboarding step 2.

## How to get to it (user POV)

- Open Solvable for the first time at any address; the guard sends the visit to the password screen titled `비밀번호 설정`.

## Driving it with verify-solvable

Preconditions:

- Fresh run (no owner). `V doctor --id <run>` exits `0`.

- **Land on setup.** Open the root. Run `V browser goto "" --id <run>` and `V browser expect-text "비밀번호 설정" --id <run>`. The URL ends in `/setup`. Save `V browser screenshot setup-initial --id <run>` and record `V browser rect --role button --name "다음" --id <run>`.
- **Empty submit.** Choose `다음`. Run `V browser click --role button --name "다음" --id <run>` then `V browser expect-text "비밀번호를 입력하세요" --id <run>`.
- **Too short.** Enter `short` and submit. Run `V browser fill --label "비밀번호" --value "short" --id <run>`, the same click, then `V browser expect-text "8자 이상이어야 합니다" --id <run>`. The message replaces the hint `8자 이상. 잊으면 복구할 수 없습니다.` in the same line.
- **Mismatch.** Run `V browser fill --label "비밀번호" --value "correct horse" --id <run>` and `V browser fill --label "비밀번호 확인" --value "correct hors" --id <run>`, then `V browser expect-text "비밀번호가 일치하지 않습니다" --id <run>`. Record `rect` of `다음` and screenshot `setup-mismatch`.
- **Match.** Run `V browser fill --label "비밀번호 확인" --value "correct horse" --id <run>` and `V browser expect-text "비밀번호가 일치합니다" --id <run>`. Record `rect` of `다음` and screenshot `setup-match`.
- **Stability proof.** The `top` of `다음` is identical in the initial, mismatch, and match records.
- **No owner yet.** Run `V db "select count(*) as owners from users" --id <run>`. Result is `[{"owners":0}]`.
- **Create.** Choose `다음`. Run `V browser click --role button --name "다음" --id <run>` and `V browser expect-text "solved.ac 연결" --id <run>`. The URL ends in `/onboarding`.
- **Proof.** Run `V db "select count(*) as owners from users" --id <run>` and `V db "select count(*) as sessions from sessions" --id <run>`; both return `1`. Save `V browser screenshot setup-done --id <run>` and `V browser aria setup-done --id <run>`.

## Gotchas

- The live match line only appears once `비밀번호 확인` has text; an empty confirmation shows nothing there.
- A mismatched submit sends nothing to the server and focuses `비밀번호 확인`; there is no extra error beyond the live line.
- Submitting a matching password creates the owner for the rest of the run. Prove validation paths before the create step, or launch a new run.
- Never seed the owner with an API call; the point of this recipe is the screen.
