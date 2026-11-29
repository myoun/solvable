# App shell

Once set up and linked, the owner works inside one shell: a sidebar on desktop with the Solvable menu on top and links to 탐색, 작업 공간, and 기록, or on narrow screens a bottom tab bar with the menu beside each page title. The menu switches the theme and logs out.

## Sub-features

- `shell-nav` moves between the three pages and marks the current one.
- `shell-root` sends `/` to `/explore`.
- `shell-theme` switches 시스템, 라이트, 다크 from the menu and keeps the choice.
- `shell-logout` ends the session on this device and returns to login, keeping the solved.ac link.
- `shell-mobile` replaces the sidebar with a bottom tab bar below 768px and puts the menu next to the page title.

## How to get to it (user POV)

- Finish onboarding, or sign in once the link exists; Solvable opens on `탐색`.
- Choose a page in the sidebar (desktop) or the tab bar (mobile).
- Choose the `Solvable` button (desktop) or `Solvable 메뉴` (mobile) to open the menu.

## Driving it with verify-solvable

Preconditions:

- Owner created through [Password setup](./setup-password.md) with `correct horse`, then `V fixture solvedac-link --id <run>`.

- **Root.** Run `V browser goto "" --id <run>`; `url` ends in `/explore`. Screenshot `shell-explore`.
- **Navigate.** Run `V browser click --role link --name "작업 공간" --id <run>`; `url` ends in `/workspace` and the sidebar item is highlighted in the screenshot. Repeat for `기록` → `/records`.
- **Theme.** Run `V browser click --role button --name "Solvable" --id <run>`, then `V browser click --role menuitemradio --name "다크" --id <run>`. The page turns dark; reload with `V browser goto records --id <run>` and it stays dark.
- **Mobile.** Run `V browser goto explore --width 375 --height 720 --id <run>`. The sidebar is gone, a tab bar with three items sits at the bottom, and `Solvable 메뉴` sits left of the title. Screenshot `shell-mobile`.
- **Logout.** Open the menu and run `V browser click --role menuitem --name "로그아웃" --id <run>`, then `V browser expect-url "<webOrigin>/login" --id <run>`.
- **Proof.** `V db "select count(*) as sessions from sessions" --id <run>` drops by one, and `V db "select count(*) as links from solvedac_links" --id <run>` stays `1`.

## Gotchas

- The pages are empty except their title; there is nothing else to assert on them yet.
- On desktop the mobile menu button exists but is hidden, so click `Solvable`, not `Solvable 메뉴`, at 1280px.
- The menu renders in a portal at the end of `body`; find its items by role (`menuitem`, `menuitemradio`), not by position.
- Close an open menu with `V browser press Escape --id <run>` before navigating, or the next click may land on the menu.
