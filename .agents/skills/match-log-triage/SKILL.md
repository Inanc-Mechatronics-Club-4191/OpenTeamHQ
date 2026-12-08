---
name: match-log-triage
description: Triage FRC match anomalies, brownouts, comms drops, and mechanism failures from Driver Station or WPILib .wpilog/REV logs with strict anti-overconfidence guardrails and optional wpilog-mcp integration.
---

# Match Log & Telemetry Triage

Use this skill in the pits or shop after a failed match, sudden robot disable, brownout, autonomous miss, or intermittent mechanism glitch to systematically isolate root causes from real log evidence.

## Anti-Overconfidence & Evidence Guardrails (Inspired by FRC 2363 `wpilog-mcp`)

LLMs are notorious for sounding 100% confident about the wrong root cause during hectic competition turnarounds. Enforce these strict rules on every triage:
1. **Quote Exact Timestamps & Signals:** Every hypothesis must cite exact timestamps (match time or FPGA seconds) and measured values (battery voltage, CAN utilization, loop overrun ms, motor current, error flags).
2. **State What Is Missing:** If the required signal was NOT logged (e.g., no motor current or sensor raw value in the `.wpilog`), explicitly say **`NOT LOGGED — cannot prove from telemetry alone`** instead of guessing.
3. **Separate Observation from Hypothesis:** Always split output into **(A) Verified Log Facts**, **(B) Ranked Candidate Root Causes** (with confidence `High / Medium / Low`), and **(C) 2-Minute Physical Pit Checks** to prove or falsify each candidate.
4. **Never Deploy Unverified Fixes Straight to a Match Field:** Any code change resulting from log triage must pass local compile/simulation and physical bench/practice-field verification with a mentor/lead sign-off.

## Tool & MCP Integration (`.agents/adapters.md`)

- **With `TripleHelixProgramming/wpilog-mcp` (Optional Community MCP):** Query `.wpilog` and `.revlog` files directly via MCP tools to inspect battery voltage dips, brownout triggers, CAN errors, joystick inputs, and mechanism setpoints vs. actuals.
- **Without MCP (Offline Fallback):** Accept exported AdvantageScope CSV slices, Driver Station `.dslog`/text console dumps, or pasted error stack traces dropped into `raw/`.

## Standard 6-Check FRC Failure Triage Order

1. **Power & Brownout Check:** Did battery voltage drop below ~6.8V (or stage-1/2 brownout threshold)? Correlate dips with simultaneous high-current events (swerve acceleration + shooter spin-up + climb).
2. **Radio / FMS / DS Comms Check:** Lost packets, trip time spikes, radio reboot (~20–30s blackout), Ethernet cable disconnect, or static IP conflict?
3. **CAN Bus & Device Faults:** CAN bus utilization spikes, TX/RX timeouts, sticky motor controller faults, or loose CAN/Anderson connectors under impact?
4. **Code Loop Overruns & Exceptions:** Watchdog overruns (>0.02s), unhandled NullPointerException / crash-reboot loop, or conflicting Command requirements cancelling an active subsystem?
5. **Sensor & State-Machine Mismatch:** Inverted encoder, stale vision pose jump, triggered/unplugged limit switch, or wrong alliance-color mirroring in auto?
6. **Mechanical vs. Software Split:** Motor commanding full output while mechanism velocity stays near zero (jam, stripped gear, slipped belt/pulley, uncoupled shaft) vs. zero command output (software/input logic).

## Post-Triage Memory Handoff (`memory.write`)

- Log confirmed root causes and pit fixes in `knowledge/projects/match-triage-log.md` (`[First Name / Software]`, event + match #, root cause, fix verified `bench`/`on-robot`) so the same bug never bites the team twice at playoffs or next season.
