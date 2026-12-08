---
name: team-memory
description: Read, search, write, and cross-link the team's shared Markdown knowledge graph in knowledge/ using whatever storage or memory adapter is configured in .agents/adapters.md.
---

# Team Memory (`team-memory`)

Use this skill at the start of any task to recover team history and decisions, and whenever recording durable team knowledge. The canonical source of truth is plain Markdown and CSV inside `knowledge/`, which works cleanly across Git, Obsidian, Basic Memory MCP, synced cloud drives, and web-chat snapshots.

## Resolve Active Adapter

Check `.agents/adapters.md` for the team's configured `memory.read` and `memory.write` bindings:
- **Live MCP / Memory Server (e.g., Basic Memory):** Use the connected search, read, context, and checksum-guarded edit tools against the team's configured project, verifying that updates persist back to `knowledge/`.
- **Local Git / Synced Folder:** Read and edit files directly under `knowledge/`. Pull or sync before writing (`git pull --rebase` when using Git) so concurrent edits from teammates do not collide.
- **Web-Chat / Manual Snapshot:** Read from the attached `TEAM_BRAIN_SNAPSHOT.md` (or pasted note) and output a clearly labeled copy-paste Markdown patch block naming the exact target path under `knowledge/`.

## Standard Recall Sequence

1. Run `memory.read("knowledge/INDEX.md")` and `memory.read("knowledge/open-loops.md")` first so you do not duplicate work or contradict an accepted decision.
2. Read `knowledge/team-profile.md` if drafting external communications, checking brand rules, or verifying team dates/metrics.
3. Open only the relevant domain notes (`knowledge/decisions/`, `knowledge/meetings/`, `knowledge/sponsors/`, `knowledge/outreach/`, `knowledge/projects/`, `knowledge/inventory/`, `knowledge/people/roles.md`, `knowledge/comms/source-map.md`).
4. Never assume stale notes override live operational records. For changing facts (recent email replies, task statuses, physical inventory counts, official event schedules), check `knowledge/comms/source-map.md` and verify via the live adapter (or ask the student to confirm).

## Canonical Note Format

Every Markdown note created under `knowledge/` (excluding `README.md` and `knowledge/sources/`) uses clean YAML frontmatter, typed observations, and standard wikilinks:

```markdown
---
title: Concise Note Title
type: note | decision | meeting | sponsor | outreach | project | person | comms
permalink: folder/filename-without-ext
tags: [frc, domain]
updated: YYYY-MM-DD
author: "[Name / Subteam]"
---

# Concise Note Title

One to three sentences summarizing the context and outcome.

## Observations
- [decision] What was decided, by whom, and whether mentor-approved or proposed.
- [fact] Verified fact dated to its season with source reference.
- [open-loop] Action item, Owner (due YYYY-MM-DD).

## Relations
- relates_to [[INDEX]]
- updates [[open-loops]]
```

## Guardrails

- **Shared-workstation attribution:** When `shared_workstation_attribution: true` in `team-hq.yaml` (or whenever multiple students share a shop computer or chat), always ask for or record `[Name / Subteam]` on every new note, decision, and edit.
- **Conflict-free filenames:** Create dated slugs (`YYYY-MM-DD-topic.md`) for meetings, decisions, and comms digests instead of appending to huge monolithic files. Keep `knowledge/INDEX.md` and `knowledge/open-loops.md` as the only rolling hub files.
- **Read-only mirrors:** Never hand-edit files inside `knowledge/sources/`; they are reserved for automated or imported read-only mirrors.
- **Zero student PII and secrets:** Never store student phone numbers, home addresses, private student emails, passwords, API keys, Bearer tokens, or private invitation URLs in `knowledge/` or `raw/`.
- **Language convention:** Follow `team-hq.yaml` (`ops_language` for keys, paths, and tags; `team_language` or the requester's language for prose and team updates).
