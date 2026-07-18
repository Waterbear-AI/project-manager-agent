/* =============================================================================
 * PROJECT MANAGER — SOURCE OF TRUTH
 * -----------------------------------------------------------------------------
 * This file is the single source of truth for your project portfolio.
 * The dashboard (dashboard.html) reads this object and renders it. Your agent
 * (the project manager) reads + edits this file as new information comes in.
 *
 * Loaded into the browser as a global: window.PM_DATA
 *
 * ---- SCHEMA -----------------------------------------------------------------
 * meta.schemaVersion  number   the data-shape version — managed by tools/migrate.js,
 *                              don't hand-edit it (see tools/schema.js).
 *
 * project:
 *   id            string   stable kebab-case id (never change once set)
 *   name          string   display name
 *   oneLiner      string   what it is, in one sentence
 *   status        enum     "active" | "exploring" | "paused" | "done"
 *   health        enum     "on_track" | "at_risk" | "blocked" | "unknown"
 *   priority      enum     "P0" | "P1" | "P2" | "P3"   (P0 = do now)
 *   stage         string   freeform phase label (e.g. "discovery", "build", "launch")
 *   progress      number   0-100, rough completion (null if unknown)
 *   timeTargetPct number   target % of weekly capacity (null if unset)
 *   lastTouched   string   ISO date you last worked on it
 *   people        [{name, role}]                 team / collaborators
 *   workstreams   [{name, owner, status, note}]  parallel tracks within a project
 *                          status: "active" | "planning" | "blocked" | "paused"
 *   locations     [{label, path}]   where info/code/docs live (paths or URLs)
 *   nextActions   [{title, owner, effort, estMinutes, due, done, doneDate, focus, today, note, priority}]
 *                          owner: who's responsible ; effort: "S"|"M"|"L" ;
 *                          estMinutes: est. task time in minutes (number|absent) — focus list shows a ⏱ column + sorts shortest-first ;
 *                          due: ISO date|null ; done: bool ;
 *                          doneDate: ISO date the task was completed (set when done:true) — powers the "Done This Week" list ;
 *                          focus: bool (in the "This Week" pool) ;
 *                          today: bool (pulled into "Focus for Today") ;
 *                          note: optional free-text status update (shown via expander in the UI) ;
 *                          priority: optional per-task "P0".."P3" override (else inherits the project's)
 *   milestones    [{title, done, target}]
 *   risks         [string]
 *   openQuestions [string]   things you need the owner to tell you
 *   log           [{date, note}]   newest last
 *
 * window.PM_DATA also has a top-level `team` array (availability across projects):
 *   team[]: { name, project, away: [{from, to, type, availability, note}] }
 *     type: "traveling" | "ooo" | "limited" | "vacation"
 *     availability: short free text (e.g. "Online from a hotel")
 *     dates are ISO YYYY-MM-DD. The dashboard auto-hides fully-past entries.
 *
 * window.PM_DATA also has a top-level `contacts` array (people to circle back with):
 *   contacts[]: { name, email, context, added, touchBase, done, note }
 *     added:     ISO date you added them
 *     touchBase: ISO date to reach out — default cadence is added + 3 months
 *                (the dashboard computes it from `added` when touchBase is absent)
 *     done:      bool — true once you've followed up (drops it from the list)
 * =========================================================================== */

window.PM_DATA = {
  meta: {
    schemaVersion: 1,
    // Fed to the dashboard's "who's doing what" view — it treats nextActions/workstreams
    // whose `owner` doesn't match this (first-name match) as a colleague, not you.
    owner: "Your Name",
    updated: null,
    weeklyCapacityHours: null,
    workingStyle: "",
    cadence: "",
    note: "TEMPLATE — this project is a placeholder showing the schema in use. Delete it once your real portfolio is populated during onboarding (see CLAUDE.md)."
  },

  team: [],

  // People to circle back with. Default cadence: touch base 3 months after `added`
  // (the dashboard computes touchBase from `added` when it isn't set explicitly).
  contacts: [],

  projects: [
    {
      id: "example-project",
      name: "Example Project",
      oneLiner: "A clearly-fake placeholder project showing the data.js schema in use — delete once real projects are added.",
      status: "exploring",
      health: "unknown",
      priority: "P2",
      stage: "discovery",
      progress: 0,
      timeTargetPct: null,
      lastTouched: null,
      people: [
        { name: "Ada Lovelace", role: "Example collaborator" }
      ],
      workstreams: [
        { name: "Example workstream", owner: "Ada Lovelace", status: "planning", note: "Illustrates the workstreams field." }
      ],
      locations: [
        { label: "Example repo", path: "https://github.com/example/example-project" }
      ],
      nextActions: [
        { title: "Delete this example project once real data is in place", owner: "Your Name", effort: "S", due: null, done: false, focus: true, today: true, note: "Placeholder task — remove the whole 'example-project' entry during onboarding.", priority: "P2" }
      ],
      milestones: [
        { title: "Example milestone", done: false, target: null }
      ],
      risks: [],
      openQuestions: [
        "This is a template — replace with your real project's open questions."
      ],
      log: [
        { date: "2000-01-01", note: "TEMPLATE — placeholder date; not a real event. Seeded as a schema example — replace with a real log entry (or delete this project) once onboarding runs." }
      ]
    }
  ]
};
