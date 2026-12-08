---
name: session-handoff
description: Close out substantive team work by recording attributed decisions, evidence labels, and next actions into knowledge/ and open-loops.md so the next teammate can resume cleanly.
---

# End-of-Session Handoff (`session-handoff`)

Run this workflow at the end of any substantive work session (unless the requester asked for a read-only check or explicitly requested not to save). High-school robotics work happens in short bursts across rotating students; a clean 60-second handoff stops institutional knowledge from walking out the door.

## Checklist

1. **Verify attribution (`[Name / Subteam]`):**
   - Confirm who ran the session. On shared lab computers (`shared_workstation_attribution: true`), always ask for `[Name / Subteam]` before recording decisions or open-loop edits.
2. **Record durable outcomes in `knowledge/` (`memory.write`):**
   - Save new technical, PR, sponsorship, outreach, or operational findings into the appropriate domain note (or a new dated file `knowledge/decisions/D-###-slug.md` or `knowledge/meetings/YYYY-MM-DD-slug.md`).
   - **Keep evidence stages strictly distinct:**
     - `[idea]` — Unapproved brainstorm or option.
     - `[decision]` — Explicitly note whether **proposed** or **mentor-approved**.
     - `[verified]` — Confirmed real-world outcome (email verified in Sent, part physically received, test passed).
   - **Engineering evidence labels:** For robot, CAD, or software work, explicitly tag whether a finding came from an **estimate**, **CAD check**, **simulation**, **bench test**, or **on-robot test**.
   - **Draft honesty:** Never mark an unsent email, unsubmitted grant, or unmerged PR as "completed" or "sent"; record it as `draft ready — pending mentor approval`.
3. **Refresh `knowledge/open-loops.md`:**
   - Mark completed items as resolved with date and `[Name / Subteam]`.
   - Add new pending actions with a single named owner, concrete next step, and deadline (clearly distinguishing official external deadlines from internal team targets).
   - If any external tool failed or was offline during the session, log the gap as an open loop so the next teammate does not assume it was checked.
4. **Sync via the configured adapter (`.agents/adapters.md`):**
   - **Git / Local Folder:** Suggest or prepare a clean commit message (`handoff: YYYY-MM-DD <topic> [Name/Subteam]`) and remind the student to pull/rebase before pushing to the team's **private** HQ repo. Never push directly to protected robot/web production branches without PR approval.
   - **Web-Chat / Manual:** Emit a single copy-pasteable `### Team Memory Update` Markdown block naming the exact destination file(s) so the student can save it in 10 seconds.
   - **Optional External Journal/Wiki Adapter:** Only if the team configured an external journal or doc adapter in `.agents/adapters.md`, prepare a 25–50 word chronological entry for review.
5. **Deliver a crisp 3-part closing summary:**
   - **What changed / was produced** (with exact file paths, drafts, or test results)
   - **What needs mentor approval** (exact action + recipient/cost/scope, or "None")
   - **Single clearest next action + owner** for the next shift.
