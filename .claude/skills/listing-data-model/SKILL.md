---
name: listing-data-model
description: "The single comparable-listing format every source converts to, plus make/model/variant taxonomy and de-duplication rules. Use when reading, storing or pricing aircraft listings."
user-invocable: false
---

# Listing data model

Every comparable, whatever its source (Claude web search on an allowed site, or pasted in by the user), becomes this JSON object:

```json
{
  "source": "globalair.com | avbuyer.com | helitrader.com | user",
  "url": "https://...",
  "seen_at": "2026-12-14T15:00:00Z",
  "category": "jet | turboprop | piston-single | piston-twin | helicopter-turbine | helicopter-piston",
  "make": "Cessna",
  "model": "Citation",
  "variant": "CJ3+",
  "year": 2018,
  "serial": "525B-0xxx | null",
  "registration": "N123AB | null",
  "airframe_hours": 4345,
  "engines": [{"hours_since_new": 4345, "hours_since_overhaul": null, "tbo_hours": 4000, "program": "TAP Blue | JSSI | MSP | ESP | CorporateCare | none | unknown"}],
  "damage_history": "none | yes | unknown",
  "avionics": ["Garmin G3000"],
  "location_country": "US",
  "price": {"amount": 7250000, "currency": "USD", "on_request": false},
  "price_usd": 7250000,
  "fx": {"rate": 1.0, "date": "2026-12-14", "source": "listing | frankfurter"},
  "evidence": "short quote of where each number came from"
}
```

## Rules
- `variant` is required for jets and helicopters. Never compare across variants (CJ1 ≠ CJ3 ≠ CJ4; R44 Raven I ≠ Raven II).
- Unknown is `null` or `"unknown"`, **never a guess**.
- A listing with `on_request: true` is kept (it shows market depth) but is **not priced**.
- De-duplicate: the same aircraft is often listed on several sites. Same serial or registration = same aircraft; otherwise same variant + year + hours within 1 % = probable duplicate (keep the most recent `seen_at`).
- Keep `evidence` short: it lets a human check the number against the source page.
