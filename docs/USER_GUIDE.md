# Type1Skills User Guide

Type1Skills is an independent Type 1 risk harness for coding agents. It gives
your AI workflow a **decision spine**: every branch, model switch, context
choice, and operation is classified as reversible (Type 2) or hard-to-reverse
(Type 1) and logged before consequences become permanent.

This guide takes you from install to your first audited run.

- [1. Install](#1-install)
- [2. Verify](#2-verify)
- [3. Quickstart](#3-quickstart)
- [4. Skill packs](#4-skill-packs)
- [5. Plugins](#5-plugins)
- [6. Where files land](#6-where-files-land)
- [7. Inside a session](#7-inside-a-session)
- [8. Context files](#8-context-files)
- [9. CLI reference](#9-cli-reference)
- [10. Troubleshooting](#10-troubleshooting)

---

## 1. Install

Type1Skills is free, MIT-licensed, and needs no account. Pick one:

```bash
# shell
curl -fsSL https://www.type1skills.com/install.sh | sh

# npm
npm install -g https://github.com/vibelibs/type1skills/archive/refs/heads/main.tar.gz

# pnpm
pnpm add -g https://github.com/vibelibs/type1skills/archive/refs/heads/main.tar.gz

# bun
bun add -g https://github.com/vibelibs/type1skills/archive/refs/heads/main.tar.gz
```

## 2. Verify

```bash
type1skills --version
type1skills help
```

`help` prints the full command list. If `type1skills` is not found, make sure
your global package bin directory is on your `PATH`.

## 3. Quickstart

The fastest path to value is: install the harness, activate the pack your repo
needs, and run.

```bash
# 1. From the root of the project you want to work in:
cd my-project

# 2. Activate the full operating lane (ideation → release):
type1skills install @type1skills/spark

# 3. (Optional) add an observability plugin:
type1skills plugin install @type1skills/skill-matrix

# 4. Confirm what landed:
ls .type1skills/skills
```

Activated packs live beside your code in `.type1skills/` so they travel with the
repo and stay reviewable in version control.

## 4. Skill packs

A skill pack is a bundle of operating skills the harness loads on demand. Install
the whole lane with `@type1skills/spark`, or activate a single stage.

| Package | Stage | What it does |
| --- | --- | --- |
| `@type1skills/spark` | Full pipeline | The complete spark-to-ship lane: ideation, debate, approval, implementation, closeout, review, and release. |
| `@type1skills/ideas` | IDEAS | Turn rough market signals into ranked product bets with Type 1 risk notes. |
| `@type1skills/incubator` | INCUBATING | Run an optimistic-vs-cautious debate before an idea consumes roadmap. |
| `@type1skills/approval` | APPROVING | Promote a proven idea into acceptance criteria, TODOs, and a reversible first step. |
| `@type1skills/todo` | TODO | Ship the smallest credible slice of the next task and prove it with focused tests. |
| `@type1skills/closeout` | DOING | Force the last mile: verification evidence, docs impact, and handoff clarity. |
| `@type1skills/review` | DONE | Put a reviewer in the loop that hunts regressions and irreversible mistakes first. |
| `@type1skills/release` | DONE | Turn verified work into a release path: source control, CI gates, deploy, rollback. |

```bash
type1skills install @type1skills/review
```

Installing a pack copies its skill files into `.type1skills/skills/`. Re-running
`install` is safe and idempotent — it refreshes the files in place.

## 5. Plugins

Plugins add UI and observability surfaces on top of the harness.

| Plugin | What it does |
| --- | --- |
| `@type1skills/ideas-radar` | A static innovation cockpit for accepted, incubating, inbox, and rejected ideas. |
| `@type1skills/skill-matrix` | Skill usage, usefulness, runtime pressure, and token consumption per skill. |

```bash
type1skills plugin list                                  # show bundled plugins
type1skills plugin install @type1skills/skill-matrix     # install one
```

Plugins are copied into `.type1skills/plugins/<name>/` with their `plugin.json`
manifest and entry files.

## 6. Where files land

Everything Type1Skills activates is local to the current project:

```
my-project/
└── .type1skills/
    ├── skills/                 # skill packs (install <package>)
    │   ├── spark-to-ship.md
    │   ├── review.md
    │   └── …
    └── plugins/                # plugins (plugin install <package>)
        └── skill-matrix/
            └── plugin.json
```

Nothing is written outside `.type1skills/` in your project, and no global or
home-directory state is required. Commit `.type1skills/` to share the exact
operating setup with your team, or git-ignore it to keep it per-developer.

## 7. Inside a session

The harness is where the packs run. The decision spine is always on:

- **Four modes** — interactive TUI for live work, `print --json` for CI and
  scripts, an `rpc` stdin/stdout protocol, and an SDK to embed the harness in
  your own product.
- **Model switching** — switch provider and model mid-session across 15+
  providers without losing the conversation. The session state is preserved.
- **Tree-structured history** — branch a safer attempt, walk the session tree,
  and `export` a run to a durable HTML artifact or `share` a branch by URL.
- **Steering** — course-correct while the agent runs, or queue a follow-up after
  it finishes. Long work stays conversational.

## 8. Context files

Type1Skills reads project context from files that live beside your code:

- **`AGENTS.md`** — project instructions that travel with the repo.
- **`SYSTEM.md`** — extend or overwrite the system prompt without rebuilding the
  harness.

Context compresses automatically as it approaches the window limit while
preserving the decision spine, and skills load only when a task calls for them.

## 9. CLI reference

```
type1skills                          Start the interactive harness / show help
type1skills help | --help | -h       Show the command list
type1skills --version | version      Print the installed version
type1skills install <package>        Activate a bundled skill pack in .type1skills/skills
type1skills plugin list              Show bundled plugins
type1skills plugin install <package> Install a bundled plugin in .type1skills/plugins
```

## 10. Troubleshooting

- **`Unknown Type1Skills package`** — the bundled CLI installs the packages
  listed in section 4. Run `type1skills help` to see valid names. Git and
  third-party installers are part of the extension contract and arrive after the
  preview CLI.
- **`Missing package name`** — `install` and `plugin install` need a package
  argument, e.g. `type1skills install @type1skills/spark`.
- **`command not found: type1skills`** — your global npm/pnpm/bun bin directory
  is not on `PATH`. Add it, or reinstall with a package manager whose global bin
  is already on `PATH`.
- **Where did my files go?** — always `.type1skills/skills/` and
  `.type1skills/plugins/` in the directory you ran the command from.

---

Free and open source. Issues and contributions:
<https://github.com/vibelibs/type1skills>.
