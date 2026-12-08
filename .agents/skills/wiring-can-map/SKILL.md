---
name: wiring-can-map
description: Maintain a single-source-of-truth FRC electrical wiring, CAN ID, PDH/PDP breaker, PWM/DIO/Analog port, and power-budget map that stays synchronized between Electrical and Software subteams.
---

# Wiring, CAN ID & Power-Distribution Map

Use this skill whenever Electrical or Software adds a motor, sensor, CAN device, camera, or power rail so the physical control board and robot code never drift out of sync in the pits.

## Guardrails

- **Never invent or guess a CAN ID, port number, or breaker rating.** Missing values must be labeled `[TBD — verify on robot]` (`blank ≠ zero` — remember CAN ID `0` is often a factory default conflict!).
- **Flag Factory Default Collisions:** Immediately warn if any device is left at CAN ID `0` or duplicates another device ID on the same CAN bus (rio vs. CANivore).
- **Physical Safety Check:** Always verify wire gauge (AWG) matches breaker ampacity per current FRC Game Manual electrical rules (e.g., 40A → 12 AWG minimum, 30A → 14 AWG, 20A → 16 AWG, 10A → 18 AWG; confirm against the current season's exact manual table!).

## Workflow

1. **Read Current Map (`memory.read`):**
   - Load `knowledge/projects/wiring-map.md` and `knowledge/projects/robot-specs.md`.

2. **Audit & Update Device Tables:**
   Maintain four clean, scannable tables inside `knowledge/projects/wiring-map.md`:
   - **CAN Bus Table:** `CAN Bus` (`rio` / `canivore`), `CAN ID`, `Device Type` (TalonFX, SPARK MAX/Flex, CANcoder, Pigeon 2, PDH, etc.), `Subsystem & Role`, `PDH/PDP Channel`, `Breaker (A)`, `Wire Gauge (AWG)`, `Firmware Checked?`, `Status` (`CAD` / `bench` / `on-robot`).
   - **PWM / DIO / Analog / Relay Table:** `Port Type`, `Port #`, `Sensor/Actuator`, `Subsystem`, `Signal Notes` (e.g., inverted, pull-up, 5V vs 3.3V).
   - **Network & Vision Table:** Static IP / hostname (`10.TE.AM.xx`), device (roboRIO/SystemCore, Radio, Limelight, Orange Pi / PhotonVision coprocessor, Driver Station), PoE / 12V supply rail, Ethernet switch port.
   - **Power & Brownout Budget:** Sum peak stall/limit current draw per subsystem against configured stator/supply current limits and battery capacity.

3. **Generate Code Constants Snippet (Review-Only):**
   - Offer a matching `Constants` reference block (Java, C++, or Python — matching team language) so Software can cross-check against the physical wiring map without silent mismatches.
   - Remind the team: **changing CAN IDs in robot code is an "Ask First" action** requiring Electrical + Software lead verification before deploying to the physical robot.

4. **Produce Pit Troubleshooting Cheat Sheet:**
   - Generate a printable 1-page pit card sorted by **PDH/PDP Channel 0–23** and **CAN ID order** so pit crew can trace a blinking LED or tripped breaker in 15 seconds between matches.
