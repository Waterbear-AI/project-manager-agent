# Project Manager Agent

Version <!-- version:start -->`v1.0.0`<!-- version:end --> · built and tested on macOS ([platform notes](#platform-support))

A local project manager you run through your coding agent. You talk in plain language,
and it keeps a live dashboard of your projects up to date. It runs entirely on your own
machine, with nothing to sign up for.

## The problem

AI has made it normal for one person to run a whole stack of projects at once. Steps
that used to need a team, an agent can now take on directly. The strain just moves
somewhere new: doing the work gets easier, and staying on top of all of it gets harder.

Run four or five things at the same time and their status scatters. Some of it is in
your head. Some sits in a notebook, or a doc you last opened a week ago, or three
separate tools you're each half-updating. What's stalled? What's due Friday? What did
you tell that client you'd send? Keeping all of it current is a real job on its own,
and a dull one. Dull, repetitive upkeep happens to be something an agent is good at.

That upkeep is the job this hands off. Your agent logs the updates, watches deadlines,
re-sorts priorities as things shift, and keeps a written record you can rely on. Your
attention goes back to the part only you can do: deciding what happens next.

## How you use it

Using it is a loop between you, your agent, and the dashboard.

![Diagram of the two-step loop. Step 1, tell your agent: describe what you're working on, paste meeting notes, or type "add a task to Project X," and it files everything and builds your dashboard. Step 2, review and shape the board: open the dashboard in your browser to see what's next, change a task's status or priority and move tasks between your lists right there, and ask your agent for bigger edits. A repeat symbol in the middle shows that you keep running the loop as work moves and new things come in.](docs/how-you-use-it.svg)

**1. Tell your agent what you're working on.** Open a session with your agent (Claude,
Codex, whatever you use) and talk to it like you would a person. List your projects,
paste the notes from a meeting, or say something as small as "add a task to Project X
that does Y." It sorts out the details and builds your dashboard for you: projects,
priorities, deadlines, what's next.

![A simulated agent conversation in a coding-agent desktop app. The user types a plain-language update after a client meeting: the CSV import bug is blocking a demo, a saved-filters request is not urgent, and an invoice is owed today. The agent edits data.js, runs the validator, then replies with what it filed (the import bug as P0 due Wednesday, saved filters as a P2 in the backlog, the invoice due today), flags an assumption about the due date, and recommends what to do first. The user corrects the demo date and the agent updates data.js again. Simulated illustration with sample data.](docs/screenshot-conversation.png)

**2. Review the dashboard and shape it.** Open it in your browser to see where
everything stands, then act on it directly. The board is interactive. Right there in
the browser you can:

- move a task's progress from To Do to In Progress to In Review to Done,
- change a task's priority (anywhere from P0 to P3),
- move a task between your Backlog, This Week, and Today lists,
- open the Backlog to see everything parked and pull items forward when you're ready,
- click any project card to open its full context: workstreams, milestones, risks,
  open questions, and the running log of what's happened.

For anything bigger, like new tasks, a status you'd rather describe in a sentence, or
re-ranking work across projects, just ask your agent.

**Then keep the loop going.** As work moves and new things land, you drop back to step 1
and tell your agent. It updates the board, you review and adjust, and round it goes. You
have a conversation and the dashboard stays current, so you never keep a board up to date
by hand.

## What it looks like

This is the dashboard your agent keeps up to date for you.

### Focus for today and this week

Your daily working view. A stat strip runs across the top, then Focus for Today (grouped
by status) and Focus for This Week below it. Each task shows its priority, a time
estimate, and dropdowns to change its status or move it to another list.

![The Project Manager dashboard, showing a stat strip (projects, active, at risk, overdue, open actions) above a Focus for Today list grouped into In Progress, In Review, and To Do, and a Focus for This Week list below. Each row shows a priority badge, a time estimate, the project name, the task, and status and move-to dropdowns. Sample data for a solo product builder named Alex Rivera.](docs/screenshot-dashboard.png)

### All projects at a glance

Further down the page, one card per project shows its priority, health, a progress bar,
and its next action, so you can scan the whole portfolio in a few seconds.

![An All Projects grid of five project cards (Beacon, Harbor CRM, Atlas Docs, Signal Newsletter, and Grove). Each card shows the project name, a one-line summary, a priority badge, a health badge such as On track or At risk, a progress bar, the next action, and a footer with open-action and people counts and the date it was last touched.](docs/screenshot-projects.png)

### A single project in depth

Click any project card and its full context opens in a panel: the current status, the
team, workstreams, every next action, and the milestones.

![A project detail panel for a sample app called Beacon, opened over the dashboard. It shows the project's status badges, one-line summary, current status notes, team members and their roles, workstreams, a list of next actions with owners and due dates, and milestones.](docs/screenshot-project.png)

## Requirements

- **A coding agent.** Claude Code and Codex both work. Anything similar that can read and
  edit local files and run shell commands should be fine too.
- **Node.js** on your machine, to run the local dashboard server. Not sure whether you
  have it? Run the Quickstart below and your agent will tell you what's missing.
- **git** is optional. You only need it if you later decide to keep your own private
  version history (see [A note on privacy](#a-note-on-privacy)). The tool runs fine
  without it.

## Quickstart

Open your coding agent (Claude Code, Codex, or similar), start a new session in an
empty folder, and paste this:

```
Set up the Project Manager Agent in this folder (use a new subfolder if this one
isn't empty; your call). Download it as a zip rather than cloning, so no git
history comes attached. Fetch
https://github.com/Waterbear-AI/project-manager-agent/archive/refs/heads/main.zip,
unpack it, and move the files into place (the zip expands into a
project-manager-agent-main/ folder, so flatten that until the files sit directly in
the working folder), then delete the zip. Then run `npm start` to launch the local
dashboard in the background, confirm it's actually up and running, and tell me to
open http://127.0.0.1:24318/ in my browser.
```

Your agent handles setup and gives you a link. Open it in your browser and there's your
dashboard. You're left with a plain folder and no git history, so nothing is tracked or
pushed anywhere unless you decide to set that up.

## What happens next

The first time you run it, your agent notices the workspace is empty and asks a few
quick questions: what projects you're running, how much time a week you want to give
them, what to call you, and how often you'd like to check in. Answer however you'd say
it out loud; a sentence each is plenty. After that you're into the loop above: review
the dashboard and adjust it as you work, and message your agent whenever something
changes.

## Updating

Getting a newer version of this tool is a manual ask — it never checks for updates or
upgrades itself on its own. When you want the latest version, tell your agent to "update
the agent," or run `npm run update` yourself.

Either way, your data (`data.js`, `pm-overlay-state.json`, `journal.md`, `MEMORY.md`, and
the rest of your notes) is preserved — the update only replaces the tool's own code files,
and it backs up your entire install to `.backups/` before touching anything, so there's
always a way back. If the data format has changed since your version, migration runs
automatically as part of the update, so your portfolio comes out the other side in the
shape the new code expects. Want to see the plan first? Run `node tools/update.js
--dry-run`.

## A note on privacy

This project lives on GitHub as a public template, free for anyone to copy. You download
it as a plain zip instead of cloning it, so your copy keeps no link back to the public
repo. Everything you tell your agent stays in a few files inside your own folder and
syncs nowhere by default. The one thing to avoid is publishing your filled-in copy
somewhere public.

Want a backup, or the same portfolio on two machines? Set up a private git repo of your
own. It's entirely optional, and the tool runs fine without one.

## Platform support

This was built and tested only on macOS. Nothing here has been run on Linux or Windows
yet. The server is plain Node.js with no dependencies and the dashboard is a static HTML
page, so both should be fine cross-platform, but that's an expectation, not something
that's been verified. If you do run it elsewhere, the most likely rough edge is the
shell scripts (`start.sh` and `stop.sh`), which assume a bash-like shell; on Windows
you'd want WSL or Git Bash, or you can start the server directly with `node server.js`.
If you try it on another platform, a note about how it went is welcome.

## Curious how it works under the hood?

See [HOW_IT_WORKS.md](HOW_IT_WORKS.md) for the architecture, the files involved, and why
it's built the way it is.

## License

MIT. See [LICENSE](LICENSE).
