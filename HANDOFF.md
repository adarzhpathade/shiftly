# Session Handoff (2026-12-03, afternoon)

Read this first in a new session, then `BUILD_PLAN.md` (task board), `PROJECT_OVERVIEW.md` (scope + decisions log), `docs/contract-auto-habits.md` (auto-habits + password reset rules) and `AGENTS.md` (Next 16: read `node_modules/next/dist/docs/` before Next-specific code).

## Where things stand
- **Adarsh's `main` branch (`88580cf`) is untouched.** Khushi's explicit rule: **never modify or merge into `main` without her explicit approval.**
- **Live app:** https://shiftly-two-kappa.vercel.app (auto-deploys from `main` only; Vercel `adarz/shiftly`, region `sin1`, `DATA_SOURCE=real`). **Deploy only by `git push` to `main` (after approval), never `vercel deploy` from this PC.** `.vercelignore` blocks `.env*`.
- **Two feature branches created today (2026-12-03):**
  1. **`feat/khushi-changes`** (`dae0e24`, **PR #6 open**: https://github.com/adarzhpathade/shiftly/pull/6) — Skill Arcade (`/games`, `/games/[game]`) with 5 playable mini-games + Team Shift Goal, plus `15_000`ms timeout fix on `src/server/habits/repository.test.ts`. Waiting for Adarsh's review.
  2. **`feat/manager-dashboard`** (current checked-out branch, pushed to `origin/feat/manager-dashboard`, **no PR yet**) — Desktop-first Manager Team Dashboard (`/manager`, `/manager/members/[id]`), waiting for Khushi's testing & review.
- **Note on local dev server:** A dev server may still be running on `http://localhost:3000` from testing `/manager`. Always check port 3000 and stop any running Node/dev server before running `pnpm build`.
- **Untracked PDFs in repo root:** `Shiftly_Project_Abstract.pdf`, `Shiftly_Research_Paper_IEEE.pdf`, `test.pdf` were already present locally—keep them out of git commits unless asked.

## Done today (2026-12-03)
| Branch | What |
|---|---|
| `feat/khushi-changes` (PR #6) | **Skill Arcade** (`/games`, `/games/[game]`): 5 playable mini-games (*Ticket Blitz*, *Fix the Reply*, *Calm the Meter*, *Tone Match*, *Streak Chest*), **Team Shift Goal** weekly co-op bar, `completeMiniGameAction` (`XpSource.CHALLENGE` in real DB + mock support, level-up celebrations), lightweight `loadGamePlayState` for `/games/[game]`, Home (`ArcadeTeaser`) & Training entry cards, `/games` mapped to `training` tab in `AppTabBar`, plus `15_000`ms timeout fix in `src/server/habits/repository.test.ts`. |
| `feat/manager-dashboard` | **Manager Team Dashboard** (`/manager`, `/manager/members/[id]`): KPI cards (active 3d, avg score, habit consistency, inactive alert), weakest category highlight, 4-category breakdown, Team Assignments create/remove (`Assignment` table + mock store), filterable/searchable team roster, individual member drill-down (`MemberDetailScreen`), **Manager Console** link on Profile for `MANAGER`/`ADMIN`, and `Manager: Aarav` (`manager.a@shiftly.demo`) added to `DEMO_ACCOUNTS` on `/login`. |

## Verification status
- **`feat/khushi-changes` (`dae0e24`):** `pnpm typecheck`, `pnpm lint`, `pnpm test` (55/55 files, 385/385 tests), and `pnpm build` (29/29 routes) all passed.
- **`feat/manager-dashboard`:** `pnpm typecheck`, `pnpm lint`, and `pnpm build` (29/29 routes, including `/manager` and `/manager/members/[id]`) passed. `pnpm test` passed 382/384 (including all 9 new manager tests in `src/lib/manager.test.ts`, `src/server/manager/actions.test.ts`, `src/features/manager/ManagerDashboard.test.tsx`, plus 19/19 in `ranking.test.ts` on re-run); `src/server/habits/repository.test.ts` timed out at 5008ms against live Neon because the `15_000`ms timeout fix is on `feat/khushi-changes` (not merged to `main` yet).

## Known gaps / next steps (in order)
1. **Wait for Khushi's review of `/manager` (`feat/manager-dashboard`):**
   - Test locally at `http://localhost:3000/login` using `manager.a@shiftly.demo` / `demo1234` (or `admin@shiftly.demo` / `demo1234`).
   - Apply any requested changes on `feat/manager-dashboard`, then open a PR to `main` for Adarsh when she asks.
2. **Wait for Adarsh's review of PR #6 (`feat/khushi-changes`)** and merge only when explicitly approved.
3. **Glue (small, from 2026-11-23 handoff):**
   - `HabitRepository.getCoachNote` in `src/server/habits/repository.ts` still returns the rules fallback: make it delegate to `getCoachNote` from `@/server/coach`.
   - Stage-up XP is paid when the Habits page is read (`getOverview`), not when activity happens. `ActivityRecordResult.stageUps` is still empty (`TODO(habits)` in `src/server/activity/repository.ts`). Wire the stage check into activity recording.
   - Clean up stale auto-habits comment block in `src/data/index.ts`.
4. **Remaining Admin/Manager panel items (A1, A3, A4):**
   - `A2` (Team dashboard + member detail + team assignments) is now built on `feat/manager-dashboard`.
   - Still todo: Admin user/team management, scenario editor (`A3`), badges & habit templates management.
5. **Polish & pre-submission:**
   - Show the daily boss limit on page load; push notifications; PWA offline + install; real photos/3D renders (`design/ai-render-prompts.md`, `src/components/ui/game-object-sources.ts`); Playwright e2e.
   - Before submission: set `NEXT_PUBLIC_INTRO_ALWAYS` off, change demo passwords or close registration, fill `docs/` (report, ER/DFD/use case, PPT, viva notes).

## People & workflow rules
- **Khushi** (`khushichouhan22`): reviews and tests changes on feature branches first; never merge to `main` without explicit approval.
- **UI & architecture rules:**
  - Use design tokens only (`src/styles/tokens.css`, `src/components/ui/`); **no raw hex/rgb/named colors** outside `src/styles/` and `src/assets/`.
  - Screens in `src/features/<feature>/` must **not** import `next/navigation`, `@/server/*`, or `@/data/*` (pass data & actions as props from `src/app/`).
  - With `cacheComponents: true` in `next.config.ts`, wrap dynamic server page content (`requireViewer()`, `requireRole()`, DB reads) inside `<Suspense>`.
  - When switching branches, clear stale `.next/dev` if `tsc --noEmit` reports missing route types from another branch.
  - Never print `.env`; keep AI/email cost at ₹0 (Groq/OpenRouter free models, Gmail SMTP).

## Accounts and services
- Demo logins (password `demo1234`):
  - Employee: `aarohi@shiftly.demo`
  - Manager (Support Team A): `manager.a@shiftly.demo`
  - Admin: `admin@shiftly.demo` (don't share admin login publicly)
- Neon `shiftly` (`lively-water-45253969`), Groq free plan, OpenRouter free backup, Gmail SMTP (`GMAIL_USER` / `GMAIL_APP_PASSWORD`), Vercel (`adarz/shiftly`).

## Open questions (from 2026-11-23)
- Are the buddy names (Sunny, Ace, Bowie, Cappy, Nerdy, Royal) and the intro headlines confirmed?
- Show the demo-login helper on the live site? (Currently local only.)
- Are the "covers eyes" and "thumbs-up" buddy poses approved?
