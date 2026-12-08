# Robot Wiring, CAN & Breaker Map (`knowledge/projects/wiring-map.md`)

Keep this file updated whenever a motor controller, sensor, or breaker changes so Software, Electrical, and Pit Crew always share one authoritative pinout.

## CAN Bus Map
| CAN ID | Device Type | Subsystem / Function | Breaker (A) | PDH / PDP Channel | Verified On Robot? |
| :---: | :--- | :--- | :---: | :---: | :---: |
| `0` | roboRIO | Main Controller | — | Dedicated | `[ ]` |
| `1` | PDH / PDP | Power Distribution | — | Main | `[ ]` |
| `10` | _[Example Drive Motor]_ | Front-Left Drive | 40A | Ch 0 | `[ ]` |

## DIO / PWM / Analog / Solenoid Map
| Port Type | Channel | Device | Subsystem | Notes |
| :--- | :---: | :--- | :--- | :--- |
| DIO | `0` | _[Example Limit Switch]_ | _[Subsystem]_ | Normally Open / Closed |

- **Related:** [[INDEX]], [[projects/robot-specs]], [[open-loops]]
