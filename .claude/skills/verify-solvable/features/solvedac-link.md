# solved.ac link

Onboarding step 2 asks the signed-in owner to connect their solved.ac account. The screen states which permissions are requested, sends the owner to solved.ac's consent page, and after the round trip shows why a link did not happen or moves on to the app once it did.

## Sub-features

- `link-screen` shows the request sentence, the `solved.ac 연결` button, and the non-affiliation note.
- `link-start` sends the browser to solved.ac's authorize page with PKCE and the requested scopes.
- `link-result` explains `denied`, `failed`, and `invalid_state` outcomes on return.
- `link-complete` stores the link and opens the app (needs a human; see Gotchas).

## How to get to it (user POV)

- Finish [Password setup](./setup-password.md); the next screen is this one.
- Sign in on a device while the owner has no link; the guard opens this screen.

## Driving it with verify-solvable

Preconditions:

- A run where the owner exists and is signed in (Password setup through **Create**).

- **Screen.** Run `V browser expect-text "프로필, 풀이 기록, 북마크 읽기·쓰기, 로그인 유지 권한을 요청합니다." --id <run>` and `V browser expect-text "Solvable은 solved.ac와 제휴하지 않은 독립 프로젝트입니다." --id <run>`. Save `V browser screenshot link-screen --id <run>`, then repeat at `--width 375 --height 720` and in `V browser theme dark`.
- **Result messages.** For each of `denied`, `failed`, `invalid_state`, run `V browser goto "onboarding?solvedac=<result>" --id <run>`. Expect respectively `solved.ac에서 연결을 취소했습니다.`, `연결하지 못했습니다. 다시 시도하세요.`, `연결 요청이 만료되었습니다. 다시 시도하세요.`
- **Start the flow.** Run `V browser click --role button --name "solved.ac 연결" --id <run>`, then `V browser expect-url "https://solved.ac/oauth/authorize" --id <run>`. The printed `query` has `response_type=code`, `scope=profile solves bookmarks bookmarks.write offline.access`, `code_challenge_method=S256`, and `redirect_uri` equal to `<webOrigin>/api/solvedac/callback`.
- **No link stored.** Run `V db "select count(*) as links from solvedac_links" --id <run>`; result `0`.

## Gotchas

- `link-complete` cannot be verified by an agent: it needs the owner to sign in to solved.ac and consent, and solved.ac only redirects to a registered URI. Verification runs use their own port, which is not registered. Report it as not verified unless the developer completes consent on their own instance (`http://localhost:5173`), and then prove it there only with read-only checks they approve.
- With placeholder credentials (`envPlaceholders` non-empty at launch) solved.ac rejects the client, so the authorize page shows an error. The redirect URL itself is still valid proof of `link-start`.
- Clicking `solved.ac 연결` leaves Solvable for a real external site. Do not type credentials there.
- solved.ac sits behind Cloudflare, which answers headless Chrome with a challenge page (the URL gains `__cf_chl_rt_tk`). The authorize URL is the last thing an agent can prove; do not try to get past the challenge.
- `click` returns before an external navigation finishes, so its printed `url` is still Solvable. Always follow it with `expect-url`.
- `linked` and `signed_out` results never render on this screen: the guard moves a linked owner to the app and a signed-out visitor to login.
