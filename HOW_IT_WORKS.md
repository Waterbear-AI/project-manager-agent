# How it works

The technical companion to the [README](README.md). Read it if you're curious about the
moving parts. The tool runs perfectly well if you never do.

## Which agents does this work with?

Any coding agent that can read and edit local files and run shell commands in a folder.
Claude Code and Codex both work. The operating manual lives in `CLAUDE.md`, which follows
Claude Code's naming convention; `AGENTS.md` is a one-line pointer to it for agents that
look for that name instead, like Codex. Nothing in the manual assumes which agent is
reading it.

The one piece specific to Claude Code is the `SessionStart` hook in
`.claude/settings.json`, which drops today's date into the session automatically. Other
agents can be told the date, or read it themselves, at the start of a session. The
`CLAUDE.md` section called "date-comes-from-the-hook rule" covers this.

## Why not just use Notion / Linear / a spreadsheet?

Those are all fine boards. What they don't do is the filing; you keep them current
yourself. This works the other way around. You talk in loose sentences (a status update,
a link, "I'm stuck on X"), and your agent turns that into structure: it updates
priorities and health, adds the next actions, writes to the journal. The dashboard just
shows the result. You're never the one keeping a board tidy.

## Architecture

```
data.js  (truth, agent-authored)
   │
   ├──▶ dashboard.html  (view: renders data.js, read-only except the overlay)
   │
   └──▶ server.js  (serves dashboard.html + data.js; persists the overlay)
              │
              ▼
      pm-overlay-state.json  (ephemeral UI state: status/bucket/priority
                               overrides from dashboard dropdowns)
```

- **`data.js`** is the single source of truth: a schema-documented `window.PM_DATA`
  object your agent reads and edits as your portfolio changes.
- **`dashboard.html`** is a static viewer. It renders `data.js` and lets you nudge a
  task's status, bucket, or priority from the browser, but never writes back to `data.js`
  itself.
- **`server.js`** is a small Node HTTP server with no dependencies (standard library
  only, nothing to `npm install`). It serves the dashboard and `data.js`, and exposes
  `GET`/`PUT /api/state` so the dashboard can save the overlay. It binds to `127.0.0.1`
  only, meaning your own machine and not the network, so there's no login to worry about.
- **`pm-overlay-state.json`** holds only the overlay: the per-task status/bucket/priority
  overrides you set from the dashboard's dropdowns. It's small and git-trackable, and your
  agent folds it back into `data.js`. The "overlay-override rule" in `CLAUDE.md` spells
  out how.

Supporting pieces: `start.sh` / `stop.sh` / `package.json` run the server in the
background (`npm start` / `npm stop` / `npm run logs`) and auto-restart it if `server.js`
itself ever changes. `tools/validate-data.js` is a schema and integrity check for
`data.js` that catches a stray comma or a bad value before it silently breaks the
dashboard.

## What's in here

| File | What it is |
|------|------------|
| `data.js` | Source of truth for your portfolio (schema documented at the top of the file) |
| `dashboard.html` | The dashboard you open in a browser |
| `server.js` | Local server: serves the dashboard + persists the overlay |
| `start.sh` / `stop.sh` / `package.json` | `npm start` / `npm stop` / `npm run logs` |
| `pm-overlay-state.json` | Ephemeral dashboard UI state (status/bucket/priority overrides) |
| `CLAUDE.md` | The operating manual; read it to see exactly how your agent behaves |
| `AGENTS.md` | One-line pointer to `CLAUDE.md`, for agents that look for this filename |
| `MEMORY.md` | Durable cross-project facts & preferences your agent accumulates over time |
| `journal.md` | Append-only session log |
| `cadence.md` | Explains the plan/pulse/review check-in rhythm and theme-day concept |
| `tools/validate-data.js` | Integrity check for `data.js`, run before committing |
| `tools/migrate.js` | Upgrades your data to the current schema version (`npm run migrate`) |
| `tools/migrations.js` | The ordered data-migration steps `migrate.js` runs |
| `tools/schema.js` | The data schema version the current code expects (`SCHEMA_VERSION`) |
| `tools/update.js` | Manual "update the agent" flow: pulls a newer version, preserves your data (`npm run update`) |
| `update-manifest.json` | The code-file allowlist `update.js` is allowed to overwrite; everything else is preserved |
| `tools/package.sh` | Builds a clean, git-free `project-manager-agent.zip` (`npm run package`) |
| `tools/sync-version.js` | Stamps `package.json`'s version into the README (`npm run version:sync`) |
| `.claude/settings.json` | Claude Code SessionStart hook that injects today's date |
| `.claude/launch.json` | Claude Code dev-server launch config (for editor preview tooling) |

## How you get it: a downloaded zip

The Quickstart tells your agent to **download a zip** of this repo instead of running
`git clone`. There's a reason for that. A clone leaves behind a `.git` directory still
wired to the public template repo, one you can't push to and wouldn't want holding your
private data. The zip gives you a clean folder with no git history in it. GitHub builds
that zip automatically for any public repo (`.../archive/refs/heads/main.zip`), so no
build step is involved. If you'd rather cut one yourself from a specific commit, for a
release asset or an offline copy, `tools/package.sh` does it via `npm run package`.

## Updating & data migrations

Your install is a plain folder with no git link back here, so updating is a deliberate act, not
an auto-pull — nothing in `server.js` or `start.sh` ever checks for a new version on its own. The
design keeps **code and your data separable** so a newer version can replace the code without
touching what you've written. Two independent version numbers make that safe:

- **App version** (`package.json`) bumps every release — it drives "should I pull newer code?"
- **Data schema version** (`meta.schemaVersion` in `data.js`, checked against `tools/schema.js`)
  bumps only when the *shape* of the data changes — it drives "should I migrate my data?" Most
  releases don't touch it.

Ask your agent to "update the agent," or run `npm run update` (`node tools/update.js`) yourself.
It fetches a newer version (the GitHub `main` zip by default, or `--source <dir|zip|url>`), backs
up your **entire install** to `.backups/<timestamp>/`, then overwrites only the files listed in
`update-manifest.json`'s `code` array — everything else (`data.js`, `pm-overlay-state.json`,
`MEMORY.md`, `journal.md`, `cadence.md`, `.claude/settings.json`, `.compounds/`, `.backups/`) is
preserved by default, whether or not the manifest even mentions it. It then runs
`tools/migrate.js` (which reads your data's `schemaVersion`, applies any pending steps from
`tools/migrations.js`, and snapshots your data into `.backups/` again first) and
`tools/validate-data.js`, and restarts the server if it was running. `--dry-run` reports the
full plan — files that would change, the version comparison — without writing anything.

## Privacy details

Your real project data ends up in four files: `data.js`, `journal.md`, `MEMORY.md`, and
`pm-overlay-state.json`. Since you downloaded a zip and have no `.git`, none of it is
tracked or synced anywhere by default. For most people that's the right setup and the
end of the story.

If you do want history or a backup, make your own **private** git repo. That's up to you,
and the tool runs fine without one. The rule of thumb stays simple: keep your filled-in
copy off anything public. And if your agent ever finds itself in a git workspace pointed
at a public remote, it's told to stop and flag that before it writes any real data. The
privacy section of `CLAUDE.md` has the specifics.
