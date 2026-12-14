# Lycoming TBO: Service Instruction 1009BF

Source (official, FAA-approved engineering data): Lycoming SI 1009BF "Time Between Overhaul (TBO) Schedules", dated **2026-07-20**, supersedes 1009BE.
https://www.lycoming.com/sites/default/files/file/2026-07/SI1009BF_%20TBO_Schedule.pdf (downloaded and read 2026-12-14)

## Two columns now
- **Factory New/Rebuilt**: first overhaul cycle after delivery of a factory-new or factory-rebuilt Lycoming engine.
- **Overhaul**: all engines overhauled by Lycoming or a third-party shop.

## Rows that matter for pricing (hours)
| Engine | Factory new/rebuilt | Overhaul |
|---|---|---|
| O-320 (except -H) | 2600 | 2000 |
| O-360 (except -E) | 2600 | 2000 |
| IO-360-A/-C/-D/-J (200 HP), -B/-E/-F/-M/-N/-P (180 HP) | 2600 | 2000 |
| TO-360-C/-F, TIO-360-C | 1800 | 1800 |
| O-540-A/-B/-E4A5 | 2600 | 2000 |
| IO-540-C, -D, -K/-L/-M/-N/-T/-V/-W | 2600 | 2000 |
| IO-540-A/-B (290 HP) | 1400 | 1400 |
| IO-540-S/-AA, -J/-R | 1800 | 1800 |
| TIO-540-A/-F/-J/-N/-R/-S/-U | 1800 | 1800 |
| Rotorcraft: O-540-F1B5 (Robinson R44) | 2500 | 2000 |
| Rotorcraft: O-540-F1B5 (R44 Cadet) | 2500 | 2200 |
| Rotorcraft: O-360-J2A | 2500 | 2000 |

## Rules
- All engines: overhaul within **12 calendar years** of entering service or last overhaul (some extensions allowed by a qualified maintenance person, but not if affected by certain ADs).
- Notes 11 and 15 can extend TBO (combined up to +400 h) when conditions are met.
- Robinson's own airframe rule (2,200 h / 12 years for the R44) is separate and governs the helicopter overhaul.

## How AeroPrice uses it
`piston-single` and `piston-twin` default `engine_tbo_hours = 2000` (Overhaul column, most common engines). A listing that states its own TBO overrides the default (pricing.ts, engine step).
