# devnotes

devnotes is a small notes and blog web app written in Node.js and TypeScript (Express 5, SQLite through better-sqlite3, EJS views, Vitest, ESLint).

It's the companion repo for the YouTube course **"AI Software Factory: Zero to Hero"**. The course builds an AI software factory around this app one episode at a time: a Makefile gate, Claude Code hooks, git worktrees, intake and spec-writer agents, a test lock, roborev reviews, Playwright evidence, an approver with a merge gate, a release factory that builds a whole work order in parallel, AFK runs in a Sandcastle sandbox and GitHub Actions, production errors that become tickets, cost metrics and a fleet lane, and, from Season 2, a company brain in `company/` that every agent reads. Each episode's end state is an annotated git tag, so you can check out exactly what an episode shows on screen.

## Requirements

- Node.js LTS (22.12 or newer; 24 and 26 both work)
- Git
- GNU make
- bash (on Windows, Git Bash, which comes with Git for Windows)

### Windows 11

In PowerShell:

```powershell
winget install --id Git.Git -e --source winget
winget install ezwinports.make
winget install OpenJS.NodeJS.LTS
```

Open a new terminal afterwards so the updated `PATH` is picked up, then check:

```powershell
make --version
where.exe bash
```

Every Makefile recipe runs in bash (`SHELL := bash`). If `where.exe bash` lists `C:\Windows\System32\bash.exe` first (that one starts WSL), put Git's `bin` folder first on your `PATH`, for example with this line in your PowerShell profile:

```powershell
Add-Content $PROFILE '$env:Path = "C:\Program Files\Git\bin;$env:Path"'
```

`.gitattributes` keeps the Makefile and shell scripts on LF line endings, so they work even when Git checks other files out with CRLF.

### macOS and Linux

Install Node.js LTS (for example from nodejs.org, with nvm, or with your package manager). Git, make and bash are usually there already; on macOS, `xcode-select --install` provides them.

macOS ships GNU make 3.81, which runs every target but ignores `.SHELLFLAGS` (the strict bash flags need make 3.82 or newer). For the same behaviour as Windows and CI, `brew install make` and run `gmake`.

## Run it

```bash
git clone <this repo> devnotes
cd devnotes
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
make setup                # npm ci (from ep09 on, also installs Playwright's Chromium)
npm run dev               # http://localhost:3000
make check                # lint, typecheck and every test: the definition of done
make                      # lists every target
```

The app creates its SQLite database at `data/devnotes.db` (gitignored) and fills it with a few sample notes and posts on first run. Tests use an in-memory database.

| Route | What it shows |
|---|---|
| `/posts` | published posts |
| `/posts/:slug` | one post, found by its slug (`Hello, World!` becomes `hello_world`) |
| `POST /posts` | create a post (`title`, `body`), redirects to its slug |
| `/notes`, `/notes?tag=git` | notes, optionally filtered by tag |
| `/notes/:id` | one note, Markdown rendered to HTML |
| `/tags/:tag` | posts with a tag (from ep05) |
| `/dashboard/posts` | every post with its status, tags, reading time and date (from ep09; tags from ep10; Preview links for drafts and the Read column from ep11) |
| `/search?q=node` | published posts whose title contains the text, matches highlighted (from ep11) |
| `/feed.xml`, `/tags/:tag/feed.xml` | RSS 2.0 of the 20 newest published posts, for the site or one tag (from ep11) |

## Episodes and tags

Check out any episode's state with `git checkout ep05` (and `git checkout main` to come back).

| Episode | Tag | What it adds |
|---|---|---|
| 03 Set up: CLAUDE.md and one Makefile | `ep03` | `AGENTS.md` and `CLAUDE.md` ("done means `make check` passes"), a Makefile with `help setup test lint typecheck check`, `SHELL := bash`, `.gitattributes` with `eol=lf`; fixes the hidden type error in `src/routes/notes.ts`; slugs switch to underscores |
| 04 Stop prompting, use hooks | `ep04` | `.claude/settings.json` with a `Stop` hook running `.claude/hooks/gate.sh` (`make check`, exit 2 blocks, `stop_hook_active` loop guard) and a `PreToolUse` hook `.claude/hooks/protect.sh` that keeps the agent away from the Makefile and hooks; `slugify` gets an optional separator |
| 05 Run 5 agents at once: git worktrees | `ep05` | `make worktree-add NAME=… PORT=…` and `make worktree-remove NAME=…`, `.worktreeinclude`, a parallel-work section in `AGENTS.md`, an implementer subagent with `isolation: worktree`; the DEV-141 tags feature (`/tags/:tag`) |
| 06 Intake and spec-writer agents | `ep06` | `.claude/agents/intake.md` and `spec-writer.md`, `factory/templates/spec.template.md`, `make factory-new SLUG=…`, job folders under `factory/jobs/<KEY>-<slug>/` with `ticket.md`, `verdict.md`, `risk.json`, `spec.md` and `status` |
| 07 The AI coder can't touch the tests | `ep07` | `test-writer` and `implementer` agents, `make stage-tests`, `make stage-build`, `make tests-locked` (now part of `make check`), the `PreToolUse` hook `.claude/hooks/guard-tests.sh`, and the DEV-150 job (slugs capped at 50 characters) |
| 08 Every commit gets an AI code review | `ep08` | `REVIEW.md`, `.roborev.toml`, `make review` (`roborev review --branch --wait`) and `make fix` (`roborev refine --max-iterations 3`); the DEV-151 job (escaped meta description on post pages) |
| 09 Make your AI prove it works | `ep09` | Playwright (`playwright.config.ts`, `e2e/evidence.spec.ts`), `make evidence STEP=before\|after` with `factory/evidence.sh` and `factory/report.mjs` (a WROTE / RAN / OBSERVED report), an evidence rule in the Stop gate, the `/dashboard/posts` page and the DEV-162 job (Draft badge) |
| 10 Should AI be allowed to merge to main? | `ep10` | `.claude/agents/approver.md`, `factory/rules.sh` (risk rules), `make merge` with `factory/merge.sh` (approval pinned to the PR head, `make check` on the merged result in a scratch worktree, exit 3 + `needs-human` label to escalate, `gh pr merge --match-head-commit`), the `PreToolUse` Bash hook `.claude/hooks/no-merge.sh`, `tests-locked` scoped to the job's own evidence.json; the DEV-170 job (one escape function) and the DEV-174 job (tags column in the dashboard) |
| 11 My AI factory builds a whole release while I sleep | `ep11` | `factory/config.yaml`, `factory/backlog.md`, the planner and merger agents, the factory skill (`/factory run`, `/factory run JOB`, `/factory approve`), the spine `factory/bin/jobs.sh`, `route.sh`, `checks.sh`, `make dashboard`, `make worktree-add ... BASE=staging`, `protect.sh` guarding the spine, evidence checks without a table row, and release 2026.12 (DEV-180 to DEV-189; DEV-187 is held) |
| 12 Run your AI factory AFK, safely | `ep12` | Sandcastle (`.sandcastle/` with a Docker sandbox, `merge-to-head`, `make afk`), GitHub Actions (`ci.yml` running `make check`, `roborev.yml` from `roborev init gh-action`, `factory.yml` on the `ai-ready` label or a Jira `repository_dispatch`, `intake.yml` with a `FACTORY_TOKEN`), `protect.sh` guards `.github/` and `.sandcastle/`; the DEV-190 job (at most 5 tags per post) |
| 13 My AI factory fixes its own bugs | `ep13` | Error reporting (`src/instrument.ts` with `@sentry/node`, `src/lib/posthog.ts` with `posthog-node`), the Sentry relay `POST /hooks/sentry` (HMAC check → `repository_dispatch` `prod-error`), the triage agent (`.claude/agents/triage.md`, `factory/triage.schema.json`), `.github/workflows/triage.yml` (`claude -p --json-schema`, one run at a time) and `factory/bin/triage-act.sh`; `intake.yml` skips `prod-error` issues; the GH-90 job (unique slugs) |
| 14 What my AI software factory really costs | `ep14` | A ledger of every worker run (`factory/ledger.csv`, written by `jobs.sh`; `factory/ledger.example.csv` holds this episode's rows), `make metrics` (cost per finished job), rework counts from the Stop gate and `make review` (`factory/bin/event.sh`), `max_turns` next to `max_budget_usd`, risk-based model routing (`factory/bin/model.sh`, `build_*`/`review_*` in `config.yaml`, `model: inherit` for the builders, `roborev review --model`), `post_commit_batch_size`, and a fleet lane (`"lane": "fleet"` from intake, `jobs.sh ship`, the `bump-only.mjs` rule in `rules.sh`); the DEV-215 and DEV-217 fleet jobs |
| 15 I gave my AI agents a company brain | `ep15` | `company/` (index, about, prices, clients, voice, approvals, processes/new-lead, support, onboarding), an AGENTS.md "Company brain" section, `CLAUDE.md` imports `company/approvals.md`, the `brain` skill, the `PreToolUse` hook `.claude/hooks/brain-guard.sh` (company/ only on a `brain/` branch), `make brain-check` (`factory/bin/brain-check.sh`, part of `make check`), intake reads `company/about.md`; DEV-221 (Team price change through a PR) and DEV-222 (rejected: phone support) |
| 16 My AI sales team works while I sleep | `ep16` | HubSpot over its remote MCP server (local `claude mcp add`, OAuth connector), `sales/gmail-draft.mjs` (Gmail `users.drafts.create` only) and `make draft`, the `PreToolUse` hook `.claude/hooks/no-send.sh` on `Bash|mcp__.*` with `test/no-send.test.ts`, `company/processes/sales.md`, the `/sales` skill and `make sales` |
| 17 AI runs my marketing, I just approve | `ep17` | the `marketer` agent, the `/marketing` skill (`week`, `sync`), `make claims` (`factory/bin/claims.mjs`) inside `make check`, `marketing/` (insights, drafts, `calendar.md`), `no-send.sh` also blocks schedule tools |
| 18 Deal signed → project ready | `ep18` | `src/ops/` HubSpot webhook receiver (`X-HubSpot-Signature` over the raw body, once per deal) and `make ops`, `test/ops-receiver.test.ts`, the `/onboard` skill (Jira epic + tasks from `company/processes/onboarding.md`, a Gmail draft through `make draft`, a Stripe draft invoice), the `PreToolUse` hook `.claude/hooks/deny-money.sh` on `mcp__stripe__.*` |
| 19 An AI support agent that knows my business | `ep19` | `company/support/faq.md` and `playbook.md`, the `support` agent (HubSpot help desk tickets → `DRAFT REPLY` notes with a source, escalations, Jira bugs labelled `factory` for `factory.yml`), the `PostToolUse` audit hook `.claude/hooks/audit.mjs` (every tool call to `logs/audit/<date>.jsonl`, gitignored) with `test/audit.test.ts`, `protect.sh` guards `logs/audit`; DEV-261 (search misses `über` vs `Über`) is filed, not fixed |
| 20 AI agents run my company: every guardrail | `ep20` | `factory/bin/run.sh` and `factory/limits.yaml` (one door: `--max-budget-usd`, `--max-turns`, a weekly cap, run logs in `logs/runs/`), `make sales`, `marketing`, `support` and `company`, the ops receiver runs `/onboard` through `run.sh`, `factory/monday.mjs` and `make monday`, `.claude/hooks/log-denied.mjs` called by every deny hook, the desk in `audit.mjs`, `protect.sh` guards `limits.yaml` and `monday.mjs`, "Never automated" in `company/approvals.md` (DEV-278) |

Episodes 01 and 02 are concept episodes with no code of their own; the first commit in this repo is the app as episode 03 finds it, before any factory files.

## What needs extra tools

- `make check`, `make setup`, `make worktree-add`, `make worktree-remove` and `make factory-new` need only Node, Git, make and bash.
- `make worktree-add` fetches `origin/main`, so it needs a remote called `origin` (a clone has one).
- `make review` and `make fix` need [roborev](https://roborev.io) installed and set up with `roborev init --agent claude-code`.
- `make evidence` needs Playwright's Chromium (`npx playwright install chromium`, part of `make setup` from ep09 on), a `.env` with a free `PORT`, and roborev for the review step in `STEP=after`. It's meant to run inside a job worktree named after the job, for example `../devnotes-wt/DEV-162-draft-badge`.
- `make merge` needs the GitHub CLI (`gh`, logged in with `gh auth login`), a remote called `origin` on GitHub, and a `needs-human` label (`gh label create needs-human`). Run it inside the job's worktree after pushing. `approval.md` is written by the approver agent and is gitignored.
- `/factory run` needs Claude Code (`claude -p`) and roborev for the workers, a `staging` branch and a `.env` in the main checkout. `make dashboard` needs only Node (http://localhost:4000). Each worker's `run/` folder (`result.json`, logs) is gitignored.
- `make afk` needs Docker Desktop (or Podman), the image built with `npx sandcastle docker build-image`, and `.sandcastle/.env` with `CLAUDE_CODE_OAUTH_TOKEN` (or `ANTHROPIC_API_KEY`) and `GH_TOKEN` (copy `.sandcastle/.env.example`; `.env` stays gitignored).
- The workflows in `.github/workflows/` need the repository secrets `ANTHROPIC_API_KEY` and `FACTORY_TOKEN`. `ci.yml` needs none.
- `factory/jobs/DEV-162-draft-badge/evidence/` keeps the before and after screenshots from a real run. `report.md` and the run logs are written by `make evidence` on your machine and aren't committed.
- Error reporting is off unless `SENTRY_DSN` / `POSTHOG_KEY` are set in `.env`. `/hooks/sentry` needs `SENTRY_CLIENT_SECRET`, `GITHUB_REPO` and `GITHUB_DISPATCH_TOKEN`.
- `triage.yml` needs the `ANTHROPIC_API_KEY` and `FACTORY_TOKEN` secrets and the labels `prod-error`, `severity:low|medium|high`, `needs-human` and `ai-ready`.
- `make metrics` needs only Node; on a fresh clone run `make metrics LEDGER=factory/ledger.example.csv`. `jobs.sh ship` needs `gh` (logged in), Claude Code and roborev, like `make merge`.
- `make sales` needs Claude Code with the HubSpot MCP server added (`claude mcp add --transport http --client-id <ID> --client-secret --callback-port 8080 hubspot https://mcp.hubspot.com`, then `/mcp`) and the `GMAIL_*` values in `.env`. To run it nightly on Windows:
  `$a = New-ScheduledTaskAction -Execute make -Argument sales -WorkingDirectory $PWD`
  `$t = New-ScheduledTaskTrigger -Daily -At 2am`
  `Register-ScheduledTask -TaskName devnotes-sales -Action $a -Trigger $t`
- `/marketing week` and `/marketing sync` need the PostHog (`https://mcp.posthog.com/mcp`), HubSpot and Atlassian (`https://mcp.atlassian.com/v2/mcp`) MCP servers added with `claude mcp add --transport http` and signed in with `/mcp`. `make claims` needs only Node.
- `make ops` needs a HubSpot account with Data Hub Professional or Enterprise (for the workflow's Send a webhook action), a HubSpot app's client secret in `HUBSPOT_APP_SECRET`, an HTTPS address that reaches the receiver in `OPS_PUBLIC_URL`, and Claude Code on the same machine with the hubspot (episode 16), atlassian and stripe MCP servers added and signed in with `/mcp`. Use a Stripe restricted key in test mode with Customers and Invoices write, Products and Prices read, everything else none.
- The `support` agent needs the HubSpot help desk (Service Hub Pro or Enterprise) and the HubSpot and Atlassian MCP servers added as `hubspot` and `atlassian`. Sending a bug to the factory needs a Jira Automation rule that calls `repository_dispatch` (`jira-ready`) when the `factory` label is added. The audit hook needs only Node.
- `make company` runs the sales, marketing and support desks through `factory/bin/run.sh`, so it needs everything those desks need. `make monday` needs only Node and git; it reads `logs/runs/` and `logs/audit/` (gitignored) and writes `logs/monday/<week>.md`.
- The hooks and agents under `.claude/` are read by [Claude Code](https://claude.com/claude-code). The hook scripts are plain bash, so you can test them without Claude Code:

```bash
echo '{"stop_hook_active":false}' | bash .claude/hooks/gate.sh; echo "exit $?"
echo '{"tool_name":"Edit","tool_input":{"file_path":"Makefile"}}' | bash .claude/hooks/protect.sh; echo "exit $?"
echo '{"tool_input":{"command":"gh pr merge 1"}}' | bash .claude/hooks/no-merge.sh; echo "exit $?"
echo '{"tool_name":"Edit","tool_input":{"file_path":".claude/agents/triage.md"}}' | bash .claude/hooks/protect.sh; echo "exit $?"
echo '{"tool_name":"Edit","tool_input":{"file_path":"company/prices.md"}}' | bash .claude/hooks/brain-guard.sh; echo "exit $?"
echo '{"tool_name":"mcp__gmail__send_message","tool_input":{}}' | bash .claude/hooks/no-send.sh; echo "exit $?"
echo '{"tool_name":"mcp__stripe__finalize_invoice"}' | bash .claude/hooks/deny-money.sh; echo "exit $?"
echo '{"tool_name":"Glob","tool_input":{"pattern":"*.md"}}' | node .claude/hooks/audit.mjs; echo "exit $?"
bash factory/bin/brain-check.sh
```

`company/` describes devnotes as a small hosted product for the course. Replace it with your own business; keep personal data out of git.

## License

MIT. See [LICENSE](LICENSE).
