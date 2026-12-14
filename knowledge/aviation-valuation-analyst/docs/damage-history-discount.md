# Damage-history discount: what the sources say

Checked 2026-12-14. Conclusion: **no authoritative percentage exists**; 15 % stays an ASSUMPTION inside published ranges.

| Source | What it says |
|---|---|
| VREF, "What To Know About Buying A Jet With Damage History", 2024-01-08, https://vref.com/news/what-to-know-about-buying-a-jet-with-damage-history/ | "There is no formula"; "no direct correlation between repair costs and the diminution of value"; diminution is "subjective". Factors: extent, who repaired, engineering, methods, new vs used parts, moving vs static. Superficial damage fades with time. |
| Aircraft Bluebook user guide, https://aircraftbluebook.com/user-guide | No percentage; fair market value of a damaged aircraft should be set by an experienced appraiser in the context of the current market. |
| AvWeb, "What Should You Pay for That Aircraft?", 1998-08-30, https://avweb.com/features_old/what-should-you-pay-for-that-aircraft/ | "One publication suggests deducting 5 to 25 percent for damage history, but those numbers don't mean much." Warns a flat % wrongly discounts undamaged engines/avionics. |
| AvBuyer, Jeremy Cox (certified appraiser), 2016-08-17, https://www.avbuyer.com/articles/maintenance-repair-overhaul/what-s-the-impact-of-damage-on-aircraft-value-86956 | Bluebook handbook: missing logbooks reduce value 10–25 % (used as an analogy, not a damage rule); ≥20 % of buyers put off by any damage history. |
| Duncan Aviation, Oct 2025, https://duncanaviation.aero/intelligence/what-is-aircraft-damage-history-and-how-does-it-affect-aircraft-value | No figure; about one-third of pre-2015 Global 6000s on the market had some damage history. |

## Practical rules for AeroPrice
- Apply `-d%` only when subject = "yes" and comparable = "none" (inverse when reversed); never when either is "unknown".
- Show the % and the "assumption" status in the adjustment reason.
- Candidate refinement for the owner: severity tiers (minor/bolt-on ~5 %, substantial ~15 %, structural ~25 %) would map onto the 5–25 % range; needs a new input field.
