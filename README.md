# Project Manager Agent

A local, zero-dependency AI project manager: Claude reads and writes a plain `data.js`
file that a small local dashboard renders. There's no cloud service, no account, and no
telemetry — the server only ever binds to `127.0.0.1`, and your portfolio data never
leaves your machine unless you choose to push it somewhere.

## Quickstart

Open a **new Claude Code session in an empty folder** and paste this:

```
Clone https://github.com/Waterbear-AI/project-manager-agent into the current
directory (use a subfolder if the current directory isn't empty — your call).
Then run `npm start` to launch the local dashboard server in the background,
confirm it actually came up (check server.log / hit the server, don't just
assume), and tell me to open http://127.0.0.1:4318/ in my browser.
```

Claude will pull the repo, start the server, verify it's serving, and hand you the
URL. Open it — you'll see an empty dashboard with one fake "Example Project" in it.

## What happens next

Stay in that same terminal session and just talk to Claude. On first launch, it
notices the portfolio is still the empty template and runs a short interview: what are
your projects, roughly how many hours a week you want this to cover, how you want to
be identified, and what kind of check-in rhythm you want. It uses your answers to
populate `data.js` for real and delete the example project.

After that, this is the whole workflow: talk to Claude. Paste a status update, point it
at a repo or a doc, tell it a deadline changed, ask "what should I work on?" — Claude
files everything into `data.js`, re-prioritizes, and keeps a running `journal.md` so
nothing falls through the cracks.

The dashboard itself is **read-only-ish**: its status/bucket/priority dropdowns write
to a small overlay file (`pm-overlay-state.json`), never to `data.js` directly. Claude
reconciles that overlay back into `data.js` during your next session — see `CLAUDE.md`
for exactly how.

> **Before you fill this in with real project data:** this repo is public. Your
> filled-in `data.js`, `journal.md`, `MEMORY.md`, and `pm-overlay-state.json` will
> contain private information — client names, deadlines, business details. Claude will
> flag this during onboarding and help you either move to a private repo or exclude
> those files from what gets pushed, but don't push your fork's history to a public
> remote without doing one of those first.

## Requirements

- Node.js >= 18
- git
- A Claude Code session (or another agent capable of reading/editing local files and
  running shell commands — the workflow doesn't depend on anything Claude-Code-specific
  beyond the `.claude/` hook described below)

## Architecture

```
data.js  (truth, Claude-authored)
   │
   ├──▶ dashboard.html  (view — renders data.js, read-only except the overlay)
   │
   └──▶ server.js  (serves dashboard.html + data.js; persists the overlay)
              │
              ▼
      pm-overlay-state.json  (ephemeral UI state: status/bucket/priority
                               overrides from dashboard dropdowns)
```

- **`data.js`** is the single source of truth — a schema-documented `window.PM_DATA`
  object that Claude reads and edits as your source of truth.
- **`dashboard.html`** is a static viewer. It renders `data.js` and lets you nudge a
  task's status/bucket/priority from the browser, but never writes back to `data.js`.
- **`server.js`** is a ~300-line, dependency-free Node HTTP server. It serves the
  dashboard and `data.js`, and exposes `GET`/`PUT /api/state` so the dashboard can
  persist the overlay. Binds to `127.0.0.1` only, by design — there is no auth because
  there is no network exposure.
- **`pm-overlay-state.json`** holds only the overlay (per-task status/bucket/priority
  overrides). It's small, git-trackable, and gets reconciled into `data.js` by Claude —
  see the "overlay-override rule" in `CLAUDE.md`.

Supporting pieces: `start.sh`/`stop.sh`/`package.json` (background the server with
`node --watch`, so it restarts itself when `server.js` changes), `tools/validate-data.js`
(schema/integrity check — run before every commit), and `.claude/settings.json` (a
`SessionStart` hook that stamps today's date into context, so Claude never has to guess
"today" from a stale file).

## Why not just use Notion / Linear / a spreadsheet?

Those tools are all fine boards — they just don't do the filing for you. This is the
opposite bet: you talk in unstructured sentences (status updates, links, "I'm stuck on
X"), and Claude does the synthesis work — updating priorities, health, next actions,
and a durable journal — so you never touch a form or maintain a board yourself. The
dashboard is a rendering of that work, not a thing you maintain in parallel.

## What's in here

| File | What it is |
|------|------------|
| `data.js` | Source of truth for your portfolio (schema documented at the top of the file) |
| `dashboard.html` | The dashboard you open in a browser |
| `server.js` | Local server: serves the dashboard + persists the overlay |
| `start.sh` / `stop.sh` / `package.json` | `npm start` / `npm stop` / `npm run logs` |
| `pm-overlay-state.json` | Ephemeral dashboard UI state (status/bucket/priority overrides) |
| `CLAUDE.md` | Claude's operating manual — read this to see exactly how it behaves |
| `MEMORY.md` | Durable cross-project facts & preferences Claude accumulates over time |
| `journal.md` | Append-only session log |
| `cadence.md` | Explains the plan/pulse/review check-in rhythm and theme-day concept |
| `tools/validate-data.js` | Integrity check for `data.js` — run before committing |
| `.claude/settings.json` | SessionStart hook that injects today's date |
| `.claude/launch.json` | Dev-server launch config (for editor preview tooling) |

## License

MIT — see [LICENSE](LICENSE).
