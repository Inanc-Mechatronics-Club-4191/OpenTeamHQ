---
name: robot-code-onboarding
description: Guide FRC programming onboarding, robot codebase architecture, and AI-assisted PR reviews with Team 360 Ask-First safety gates, rookie no-AI learning boundaries, FRC R303 compliance, and optional community FRC MCP composition.
---

# Robot Code Onboarding & Safe AI Programming Rules

Use this skill to help programming leads and mentors onboard new students, write a clean robot-repo `AGENTS.md`/`CLAUDE.md`, review robot pull requests, and connect optional open-source FRC technical MCP servers without creating unsafe robot behavior or bypassing student learning.

## Core FRC Programming Guardrails

1. **Rookie Learning Boundary ("Robots Building Kids"):**
   - First-year programmers should solve foundational starter issues (basic commands, sensor reads, git PR flow) **by reasoning through them first** rather than pasting uncomprehended AI code.
   - When a rookie asks for help, act as a **Socratic mentor**: explain concepts, point to official WPILib docs, and ask them to trace the state machine before writing code.
   - *A student who directs an assistant, reads every line, tests in simulation, and catches bugs is learning real engineering; a student who blindly accepts code that compiles is not.*

2. **Team 360-Style "Ask First" Safety List (Mandatory Human Sign-Off):**
   Never modify or merge changes to any of the following without explicit human/mentor review and physical bench verification:
   - **CAN IDs, PWM/DIO/Analog ports, and PDH/PDP channels** (must match `knowledge/projects/wiring-map.md`)
   - **Robot disable / safety / soft-limit / current-limit behavior** (motors MUST stop safely on disable and respect physical hard stops!)
   - **Autonomous routines & trajectory paths** (physical collision risk)
   - **Vendor dependency upgrades (`vendordeps/`) or WPILib / SystemCore breaking API migrations**
   - **Folder architecture or state-machine refactors**

3. **FRC Rule R303 (Pre-Kickoff Public Code Rule):**
   - If the team keeps OpenTeamHQ in a **private** repository, **NEVER** copy private pre-Kickoff robot code snippets stored here onto the current season's competition robot unless that code was published publicly **prior to Kickoff** per FRC Rule R303. Keep competition robot code in its own dedicated robot repository and clarify public-before-Kickoff rules with the lead programming mentor.

4. **Compose Existing Community FRC MCPs (Never Guess Stale APIs):**
   Because WPILib, SystemCore, CTRE Phoenix 6, REVLib, PathPlanner, PhotonVision, and AdvantageKit change every season, LLMs relying only on stale training memory frequently generate uncompilable code. Check `.agents/adapters.md` and `adapters/mcp-presets.json` to connect proven community servers:
   - **`fikretyukselit/frc-mcp`** (MIT, Fikret Yüksel Foundation IT) — current WPILib + Phoenix 6, REVLib, PhotonVision, PathPlanner, Choreo, AdvantageKit, YAGSL docs & migration lookup
   - **`ramalamadingdong/agentic-csa`** (BSD-3) — language-filtered (Java/C++/Python) WPILib, REV, CTRE, Redux, PhotonVision documentation reference desk
   - **`CaryWang1234/delphi-mcp`** (`chief-delphi-mcp`, MIT) — read-only Chief Delphi forum context respecting `robots.txt`

## Workflow

1. **Generate or Audit a Robot-Repo Contract (`AGENTS.md` / `CLAUDE.md`):**
   Help the programming lead write a concise (<200-line) repo contract pinning: exact WPILib/Java/C++/Python version, vendor library versions, Gradle commands (`./gradlew build`, `./gradlew test`, `./gradlew simulateJava`), subsystem IO abstraction rules, CAN ID table reference, PR safety checklist, and the "Ask First" gate.
2. **First-Pass Safety PR Review:**
   Check robot PRs against safety & reliability basics: unbounded loops, null sensor handling, missing current limits or soft limits, unclosed resources, units mismatch (meters vs. inches, radians vs. degrees, rotations vs. RPM), and thread-safety.
3. **Document & Hand Off (`memory.write`):**
   Record key architecture choices in `knowledge/decisions/` and keep `knowledge/projects/robot-specs.md` synced so next season's leads inherit a living handbook instead of tribal knowledge.
